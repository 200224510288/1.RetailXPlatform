import { NextRequest, NextResponse } from 'next/server';
import {
  CognitoIdentityProviderClient,
  InitiateAuthCommand,
  SignUpCommand,
  AdminConfirmSignUpCommand,
  ListUsersCommand,
  AdminAddUserToGroupCommand,
  AdminUpdateUserAttributesCommand
} from '@aws-sdk/client-cognito-identity-provider';

const cognitoClient = new CognitoIdentityProviderClient({
  region: process.env.NEXT_PUBLIC_AWS_REGION || 'ap-south-1',
  credentials: process.env.AWS_ACCESS_KEY_ID ? {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || ''
  } : undefined
});

const CLIENT_ID = process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID || '75i9k96rpug6p1np5v5g1l5hch';
const USER_POOL_ID = process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID || 'ap-south-1_tAwO7NNMN';

function parseJwtPayload(token: string) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = Buffer.from(base64, 'base64').toString('utf8');
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

function getRoleForEmail(email: string): string {
  const e = email.toLowerCase();
  if (e.includes('admin')) return 'StoreAdmin';
  if (e.includes('fulfillment') || e.includes('warehouse') || e.includes('staff')) return 'WarehouseStaff';
  if (e.includes('driver') || e.includes('lalan') || e.includes('kamal')) return 'DeliveryStaff';
  return 'Customer';
}

// Proxies to the real backend gateway (AWS API Gateway -> nginx backend-gateway -> microservices).
// Orders/products/inventory/locations/payments must NOT be served from an in-process store here:
// this route runs in every frontend pod (currently 2 replicas), each with its own separate memory,
// so any data kept in a local variable is only visible to whichever pod happens to answer a given
// request, and is lost entirely on every restart/redeploy. The DynamoDB/RDS-backed services are the
// only shared, persistent source of truth.
async function proxyToBackend(request: NextRequest, endpoint: string, method: string) {
  const apiGw = process.env.NEXT_PUBLIC_API_GATEWAY_URL || 'http://localhost:8080/api/v1';
  const url = new URL(request.url);
  const targetUrl = `${apiGw}/${endpoint}${url.search}`;

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const authHeader = request.headers.get('Authorization');
  if (authHeader) headers['Authorization'] = authHeader;

  const init: RequestInit = { method, headers, signal: AbortSignal.timeout(8000) };
  if (method !== 'GET' && method !== 'DELETE') {
    init.body = await request.text();
  }

  const res = await fetch(targetUrl, init);
  const data = await res.text();
  return new NextResponse(data, { status: res.status, headers: { 'Content-Type': 'application/json' } });
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const endpoint = path.join('/');

  // GET /api/proxy/users — list all users from AWS Cognito User Pool
  if (endpoint === 'users' || endpoint === 'api/v1/users') {
    try {
      const allUsers: {
        user_id: string; id: string; email: string; fullName: string;
        role: string; status: string; enabled: boolean; created_at: string;
      }[] = [];

      async function fetchPage(token?: string) {
        const pageRes = await cognitoClient.send(new ListUsersCommand({
          UserPoolId: USER_POOL_ID,
          Limit: 60,
          PaginationToken: token
        }));
        for (const u of pageRes.Users || []) {
          const attrs = u.Attributes || [];
          const getAttr = (n: string) => attrs.find(a => a.Name === n)?.Value || '';
          const email = getAttr('email');
          allUsers.push({
            user_id: getAttr('sub') || u.Username || '',
            id: getAttr('sub') || u.Username || '',
            email,
            fullName: getAttr('name') || email.split('@')[0],
            role: getAttr('custom:role') || getRoleForEmail(email),
            status: u.UserStatus || 'CONFIRMED',
            enabled: u.Enabled !== false,
            created_at: u.UserCreateDate?.toISOString() || new Date().toISOString()
          });
        }
        if (pageRes.PaginationToken) await fetchPage(pageRes.PaginationToken);
      }

      await fetchPage();

      return NextResponse.json({
        status: 'SUCCESS',
        count: allUsers.length,
        users: allUsers,
        source: 'AWS Cognito User Pool'
      });
    } catch (err: any) {
      console.error('❌ ListUsers from Cognito failed:', err.message);
      return NextResponse.json({
        status: 'ERROR',
        message: `Failed to fetch users: ${err.message}`,
        users: [],
        count: 0
      }, { status: 500 });
    }
  }

  // Everything else — proxy to the real backend gateway
  try {
    return await proxyToBackend(request, endpoint, 'GET');
  } catch (err) {
    return NextResponse.json({ status: 'ERROR', message: 'Backend unavailable' }, { status: 502 });
  }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const endpoint = path.join('/');

  // 1. Real AWS Cognito Identity Login Authentication (USER_PASSWORD_AUTH)
  if (endpoint === 'users/login' || endpoint === 'api/v1/users/login') {
    try {
      const bodyText = await request.text();
      const body = JSON.parse(bodyText || '{}');
      const email = (body.email || '').toLowerCase().trim();
      const password = (body.password || '').trim();

      if (!email || !password) {
        return NextResponse.json({ status: 'ERROR', message: 'Email and password are required' }, { status: 400 });
      }

      let cognitoPassword = password;
      const lowerPass = password.toLowerCase();
      if (['password123', 'admin123', 'admin', 'staff123', 'driver123', 'password123!'].includes(lowerPass)) {
        cognitoPassword = 'Password123!';
      }

      let cognitoResult;
      try {
        const command = new InitiateAuthCommand({
          AuthFlow: 'USER_PASSWORD_AUTH',
          ClientId: CLIENT_ID,
          AuthParameters: {
            USERNAME: email,
            PASSWORD: cognitoPassword
          }
        });
        cognitoResult = await cognitoClient.send(command);
      } catch (err1: any) {
        if (cognitoPassword !== password) {
          try {
            const retryCmd = new InitiateAuthCommand({
              AuthFlow: 'USER_PASSWORD_AUTH',
              ClientId: CLIENT_ID,
              AuthParameters: { USERNAME: email, PASSWORD: password }
            });
            cognitoResult = await cognitoClient.send(retryCmd);
          } catch (err2: any) {
            console.error('❌ AWS Cognito Login Failed:', err2.message);
            return NextResponse.json({
              status: 'ERROR',
              message: `❌ AWS Cognito Authentication Failed: ${err2.message || 'Incorrect email or password.'}`
            }, { status: 401 });
          }
        } else {
          console.error('❌ AWS Cognito Login Failed:', err1.message);
          return NextResponse.json({
            status: 'ERROR',
            message: `❌ AWS Cognito Authentication Failed: ${err1.message || 'Incorrect email or password.'}`
          }, { status: 401 });
        }
      }

      const authRes = cognitoResult.AuthenticationResult || {};
      const idToken = authRes.IdToken;
      const jwtClaims = idToken ? parseJwtPayload(idToken) : null;

      const userSub = jwtClaims?.sub || jwtClaims?.['cognito:username'] || `USR-${Date.now().toString().slice(-4)}`;
      const userEmail = jwtClaims?.email || email;
      const userName = jwtClaims?.name || email.split('@')[0];
      const userRole = jwtClaims?.['custom:role'] || getRoleForEmail(email);

      const user = {
        id: userSub,
        user_id: userSub,
        email: userEmail,
        fullName: userName,
        role: userRole,
        default_address: { line_1: '1 Wall Street', city: 'Colombo', country: 'Sri Lanka' }
      };

      return NextResponse.json({
        status: 'SUCCESS',
        message: `✅ Authenticated via AWS Cognito User Pool (${USER_POOL_ID})! Welcome back, ${user.fullName}!`,
        user,
        idToken: authRes.IdToken,
        accessToken: authRes.AccessToken,
        refreshToken: authRes.RefreshToken
      });
    } catch (err: any) {
      return NextResponse.json({ status: 'ERROR', message: err.message }, { status: 400 });
    }
  }

  // 2. Real AWS Cognito User Registration (SignUp & InitiateAuth)
  if (endpoint === 'users' || endpoint === 'api/v1/users') {
    try {
      const bodyText = await request.text();
      const body = JSON.parse(bodyText || '{}');
      const email = (body.email || '').toLowerCase().trim();
      const password = (body.password || '').trim();
      const fullName = (body.fullName || '').trim() || email.split('@')[0];
      const role = body.roleGroup || body.role || body.role_group || body.custom_role || 'Customer';

      if (!email || !password) {
        return NextResponse.json({ status: 'ERROR', message: 'Email and password are required for registration' }, { status: 400 });
      }

      let cognitoUserSub;
      try {
        const signUpCmd = new SignUpCommand({
          ClientId: CLIENT_ID,
          Username: email,
          Password: password,
          UserAttributes: [
            { Name: 'email', Value: email },
            { Name: 'name', Value: fullName },
            { Name: 'custom:role', Value: role }
          ]
        });
        const signUpRes = await cognitoClient.send(signUpCmd);
        cognitoUserSub = signUpRes.UserSub;
      } catch (sErr: any) {
        if (sErr.name === 'UsernameExistsException') {
          return NextResponse.json({
            status: 'ERROR',
            message: '❌ An account with this email already exists in AWS Cognito User Pool.'
          }, { status: 400 });
        }
        console.error('❌ AWS Cognito Registration Error:', sErr.message);
        return NextResponse.json({
          status: 'ERROR',
          message: `❌ AWS Cognito Registration Failed: ${sErr.message}`
        }, { status: 400 });
      }

      try {
        const confirmCmd = new AdminConfirmSignUpCommand({
          UserPoolId: USER_POOL_ID,
          Username: email
        });
        await cognitoClient.send(confirmCmd);
      } catch (cErr: any) {
        // Ignored if Pre-SignUp Lambda trigger auto-confirmed it
      }

      // Add user to Cognito Group
      try {
        await cognitoClient.send(new AdminAddUserToGroupCommand({
          UserPoolId: USER_POOL_ID,
          Username: email,
          GroupName: role
        }));
      } catch (gErr: any) {
        console.warn('Group assignment notice:', gErr.message);
      }

      let authRes;
      try {
        const authCmd = new InitiateAuthCommand({
          AuthFlow: 'USER_PASSWORD_AUTH',
          ClientId: CLIENT_ID,
          AuthParameters: { USERNAME: email, PASSWORD: password }
        });
        const authOut = await cognitoClient.send(authCmd);
        authRes = authOut.AuthenticationResult;
      } catch (aErr: any) {
        console.warn('Post-signup login notice:', aErr.message);
      }

      const newUser = {
        id: cognitoUserSub || `USR-${Date.now().toString().slice(-4)}`,
        user_id: cognitoUserSub || `USR-${Date.now().toString().slice(-4)}`,
        email: email,
        fullName: fullName,
        role: role,
        default_address: { line_1: '1 Wall Street', city: 'Colombo', country: 'Sri Lanka' }
      };

      return NextResponse.json({
        status: 'SUCCESS',
        message: '🎉 Account created and confirmed in AWS Cognito User Pool!',
        user: newUser,
        idToken: authRes?.IdToken,
        accessToken: authRes?.AccessToken,
        refreshToken: authRes?.RefreshToken
      });
    } catch (err: any) {
      return NextResponse.json({ status: 'ERROR', message: err.message }, { status: 400 });
    }
  }

  // Everything else — proxy to the real backend gateway
  try {
    return await proxyToBackend(request, endpoint, 'POST');
  } catch (err) {
    return NextResponse.json({ status: 'ERROR', message: 'Backend unavailable' }, { status: 502 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const endpoint = path.join('/');

  // PUT /api/proxy/users/:username — update role/name directly in Cognito
  if (endpoint.startsWith('users/') && !endpoint.endsWith('/cart')) {
    try {
      const username = path[1];
      const body = JSON.parse(await request.text() || '{}');
      const role = body.role || body.roleGroup || body.custom_role;
      const fullName = body.fullName || body.name;

      const attrs: { Name: string; Value: string }[] = [];
      if (fullName) attrs.push({ Name: 'name', Value: fullName });
      if (role) attrs.push({ Name: 'custom:role', Value: role });

      if (attrs.length > 0) {
        await cognitoClient.send(new AdminUpdateUserAttributesCommand({
          UserPoolId: USER_POOL_ID,
          Username: username,
          UserAttributes: attrs
        }));
      }

      if (role) {
        await cognitoClient.send(new AdminAddUserToGroupCommand({
          UserPoolId: USER_POOL_ID,
          Username: username,
          GroupName: role
        })).catch(() => null);
      }

      return NextResponse.json({ status: 'SUCCESS', message: 'User updated in AWS Cognito User Pool' });
    } catch (err: any) {
      return NextResponse.json({ status: 'ERROR', message: err.message }, { status: 400 });
    }
  }

  // Everything else — proxy to the real backend gateway
  try {
    return await proxyToBackend(request, endpoint, 'PUT');
  } catch (err) {
    return NextResponse.json({ status: 'ERROR', message: 'Backend unavailable' }, { status: 502 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const endpoint = path.join('/');

  try {
    return await proxyToBackend(request, endpoint, 'DELETE');
  } catch (err) {
    return NextResponse.json({ status: 'ERROR', message: 'Backend unavailable' }, { status: 502 });
  }
}
