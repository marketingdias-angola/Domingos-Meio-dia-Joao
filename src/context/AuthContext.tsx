import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { marketplaceService } from '../lib/marketplaceService';
import type { Business, UserProfile } from '../types';

interface AuthContextValue {
  user: UserProfile | null;
  business: Business | null;
  loading: boolean;
  isOnline: boolean;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (email: string, password: string, name: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  refreshBusiness: () => Promise<void>;
  setBusinessState: (business: Business | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          const profile = await marketplaceService.syncCurrentUser(firebaseUser);
          setUser(profile);
          const biz = await marketplaceService.getBusinessByOwner(firebaseUser.uid);
          setBusiness(biz);
        } else {
          setUser(null);
          setBusiness(null);
        }
      } catch (err) {
        console.error('Erro ao inicializar sessão:', err);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const refreshBusiness = async () => {
    if (!user) return;
    const biz = await marketplaceService.getBusinessByOwner(user.ownerId);
    setBusiness(biz);
  };

  const loginWithEmail = async (email: string, password: string) => {
    const profile = await marketplaceService.loginWithEmail(email, password);
    setUser(profile);
    const biz = await marketplaceService.getBusinessByOwner(profile.ownerId);
    setBusiness(biz);
  };

  const registerWithEmail = async (email: string, password: string, name: string) => {
    const profile = await marketplaceService.registerWithEmail(email, password, name);
    setUser(profile);
    setBusiness(null);
  };

  const loginWithGoogle = async () => {
    const profile = await marketplaceService.loginWithGoogle();
    setUser(profile);
    const biz = await marketplaceService.getBusinessByOwner(profile.ownerId);
    setBusiness(biz);
  };

  const logout = async () => {
    await marketplaceService.logout();
    setUser(null);
    setBusiness(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        business,
        loading,
        isOnline,
        loginWithEmail,
        registerWithEmail,
        loginWithGoogle,
        logout,
        refreshBusiness,
        setBusinessState: setBusiness,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth deve ser utilizado dentro de AuthProvider.');
  }
  return ctx;
}
