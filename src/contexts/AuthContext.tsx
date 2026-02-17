import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { User, UserRole } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  switchRole: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const mockUsers: Record<UserRole, User> = {
  analyst: {
    id: '11111111-1111-1111-1111-111111111111',
    email: 'analyst@bank.com',
    full_name: 'John Analyst',
    role: 'analyst',
    created_at: new Date().toISOString()
  },
  supervisor: {
    id: '22222222-2222-2222-2222-222222222222',
    email: 'supervisor@bank.com',
    full_name: 'Jane Supervisor',
    role: 'supervisor',
    created_at: new Date().toISOString()
  },
  auditor: {
    id: '33333333-3333-3333-3333-333333333333',
    email: 'auditor@bank.com',
    full_name: 'Bob Auditor',
    role: 'auditor',
    created_at: new Date().toISOString()
  }
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const savedRole = localStorage.getItem('userRole') as UserRole;
    if (savedRole && mockUsers[savedRole]) {
      setUser(mockUsers[savedRole]);
    } else {
      setUser(mockUsers.analyst);
    }
  }, []);

  const switchRole = (role: UserRole) => {
    setUser(mockUsers[role]);
    localStorage.setItem('userRole', role);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, switchRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
