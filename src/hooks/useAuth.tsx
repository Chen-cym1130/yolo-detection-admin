// ===================== 认证 Context =====================
import React, { createContext, useContext, useState, useCallback } from 'react';
import type { User } from '@/types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

// 模拟用户数据库
const MOCK_USERS: Array<User & { password: string }> = [
  { id: '1', username: 'admin', password: 'admin123', name: '系统管理员', role: 'admin' },
  { id: '2', username: 'user01', password: 'user123', name: '普通用户', role: 'user' },
];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('yolo_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('yolo_token'));

  const login = useCallback(async (username: string, password: string): Promise<boolean> => {
    await new Promise(r => setTimeout(r, 600)); // 模拟网络延迟
    const found = MOCK_USERS.find(u => u.username === username && u.password === password);
    if (!found) return false;
    const { password: _pw, ...userData } = found;
    const fakeToken = `mock_jwt_${Date.now()}_${userData.id}`;
    setUser(userData);
    setToken(fakeToken);
    localStorage.setItem('yolo_user', JSON.stringify(userData));
    localStorage.setItem('yolo_token', fakeToken);
    return true;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('yolo_user');
    localStorage.removeItem('yolo_token');
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
