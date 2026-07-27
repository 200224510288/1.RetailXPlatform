'use client';

import { createContext, useContext } from 'react';

export const AdminShellContext = createContext<{ openMobileNav: () => void }>({
  openMobileNav: () => {},
});

export const useAdminShell = () => useContext(AdminShellContext);
