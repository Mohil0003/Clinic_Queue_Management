import React, { createContext, useCallback, useEffect, useState } from 'react';
import type { AuthLoginResponse, User } from '../../types/api';
import api, { setAuthToken } from '../../lib/axios';

interface AuthContextValue {
  user: User | null;
  clinicName: string | null;
  clinicCode: string | null;
  clinicId: string | null;
  login: (email: string, password: string) => Promise<AuthLoginResponse>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [clinicName, setClinicName] = useState<string | null>(null);
  const [clinicCode, setClinicCode] = useState<string | null>(null);
  const [clinicId, setClinicId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const stored = localStorage.getItem('cms_auth_user');
      const storedClinic = localStorage.getItem('cms_auth_clinic');
      if (stored) {
        setUser(JSON.parse(stored));
      }
      if (storedClinic) {
        const parsed = JSON.parse(storedClinic) as {
          clinicId: string;
          clinicName: string;
          clinicCode: string;
        };
        setClinicId(parsed.clinicId);
        setClinicName(parsed.clinicName);
        setClinicCode(parsed.clinicCode);
      }
    } catch {
      return;
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const response = await api.post<AuthLoginResponse>('/auth/login', {
        email,
        password,
      });

      const data = response.data;

      if (!data.token || !data.user) {
        throw new Error('Invalid login response structure');
      }

      const user = data.user;

      setAuthToken(data.token);
      setUser(user);

      const derivedClinicId = user.clinicId != null ? String(user.clinicId) : null;
      const derivedClinicName = user.clinicName ?? null;
      const derivedClinicCode = user.clinicCode ?? null;

      setClinicId(derivedClinicId);
      setClinicName(derivedClinicName);
      setClinicCode(derivedClinicCode);

      if (typeof window !== 'undefined') {
        localStorage.setItem('cms_auth_user', JSON.stringify(user));
        localStorage.setItem(
          'cms_auth_clinic',
          JSON.stringify({
            clinicId: derivedClinicId,
            clinicName: derivedClinicName,
            clinicCode: derivedClinicCode,
          })
        );
      }

      return data;
    } catch (error) {
      setAuthToken(null);
      setUser(null);
      setClinicId(null);
      setClinicName(null);
      setClinicCode(null);
      throw error;
    }
  }, []);

  const logout = useCallback(() => {
    setAuthToken(null);
    setUser(null);
    setClinicId(null);
    setClinicName(null);
    setClinicCode(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('cms_auth_user');
      localStorage.removeItem('cms_auth_clinic');
    }
  }, []);

  const value: AuthContextValue = {
    user,
    clinicId,
    clinicName,
    clinicCode,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

