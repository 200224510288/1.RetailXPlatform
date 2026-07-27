'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const LOCAL_MODE = process.env.NEXT_PUBLIC_COGNITO_LOCAL_MODE === 'true';
const DEFAULT_LOCAL_ROLES = ['StoreAdmin', 'WarehouseStaff', 'DeliveryStaff', 'Customer'];

export default function AuthGuard({
  children,
  requiredRole,
}: {
  children: React.ReactNode;
  requiredRole?: string;
}) {
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (LOCAL_MODE) {
      // Local Dev Mode: seed a full-access session so every role/portal can be exercised without a real login.
      if (!localStorage.getItem('cognito_jwt_token')) {
        localStorage.setItem('cognito_jwt_token', 'local_dev_token');
      }
      if (!localStorage.getItem('user_email')) {
        localStorage.setItem('user_email', 'admin@smartretailx.io');
      }
      if (!localStorage.getItem('user_roles')) {
        localStorage.setItem('user_roles', JSON.stringify(DEFAULT_LOCAL_ROLES));
      }
      document.cookie = 'cognito_jwt_token=local_dev_token; path=/; max-age=86400';
      document.cookie = `user_roles=${encodeURIComponent(JSON.stringify(DEFAULT_LOCAL_ROLES))}; path=/; max-age=86400`;
      setAuthorized(true);
      return;
    }

    const token = localStorage.getItem('cognito_jwt_token');
    let roles: string[] = [];
    try {
      roles = JSON.parse(localStorage.getItem('user_roles') || '[]');
    } catch {
      roles = [];
    }

    if (!token || (requiredRole && !roles.includes(requiredRole))) {
      setAuthorized(false);
      router.replace('/login');
      return;
    }

    setAuthorized(true);
  }, [requiredRole, router]);

  if (!authorized) return null;
  return <>{children}</>;
}
