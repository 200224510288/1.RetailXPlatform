import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  if (process.env.COGNITO_LOCAL_MODE === 'true') {
    // Local Dev Mode: Cognito Auth Guard disabled so you can freely navigate & test all roles.
    const response = NextResponse.next();

    // Set default roles in cookies for dev convenience if missing
    if (!request.cookies.get('user_roles')) {
      response.cookies.set('user_roles', JSON.stringify(['StoreAdmin', 'WarehouseStaff', 'DeliveryStaff', 'Customer']), { path: '/' });
    }
    if (!request.cookies.get('cognito_jwt_token')) {
      response.cookies.set('cognito_jwt_token', 'local_dev_token', { path: '/' });
    }

    return response;
  }

  // Outside local dev mode: matched routes require a real session token, no free access.
  if (!request.cookies.get('cognito_jwt_token')) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/fulfillment/:path*', '/driver/:path*'],
};
