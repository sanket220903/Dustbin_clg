import React, { createContext, useContext, useState, useCallback, useEffect, useRef, ReactNode } from 'react';
import { User, CompanyData } from '@/types/waste';
import { auth, db } from '@/lib/firebase';
import { getCompanyData as getMockCompanyData, mockUsers } from '@/data/mockData';
import {
  inMemoryPersistence,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { ref, get, onValue } from 'firebase/database';

interface AuthContextType {
  user: User | null;
  companyData: CompanyData | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  refreshCompanyData: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Fetch user profile from RTDB
const fetchUserProfile = async (firebaseUser: FirebaseUser): Promise<User | null> => {
  try {
    const userRef = ref(db, `users/${firebaseUser.uid}`);
    const snapshot = await get(userRef);
    if (snapshot.exists()) {
      const data = snapshot.val();
      return {
        id: firebaseUser.uid,
        companyId: data.companyId,
        email: firebaseUser.email || '',
        companyName: data.companyName || '',
      };
    }

    const mockUser = mockUsers.find(
      (user) => user.email.toLowerCase() === (firebaseUser.email || '').toLowerCase()
    );

    if (mockUser) {
      return {
        ...mockUser,
        id: firebaseUser.uid,
        email: firebaseUser.email || mockUser.email,
      };
    }

    // Fallback: if no user profile in RTDB, derive companyId from email domain
    const domain = firebaseUser.email?.split('@')[1]?.split('.')[0] || 'unknown';
    return {
      id: firebaseUser.uid,
      companyId: `company-${domain}`,
      email: firebaseUser.email || '',
      companyName: domain.toUpperCase(),
    };
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }
};

// Fetch company data from RTDB
const fetchCompanyData = async (companyId: string): Promise<CompanyData | null> => {
  try {
    const companyRef = ref(db, `companies/${companyId}`);
    const snapshot = await get(companyRef);
    if (snapshot.exists()) {
      return snapshot.val() as CompanyData;
    }
    return getMockCompanyData(companyId);
  } catch (error) {
    console.error('Error fetching company data:', error);
    return getMockCompanyData(companyId);
  }
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [companyData, setCompanyData] = useState<CompanyData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const hasHandledInitialAuthState = useRef(false);

  // Disable restored sessions so the app always opens on the login screen.
  useEffect(() => {
    let isMounted = true;
    let unsubscribe = () => undefined;

    const initializeAuth = async () => {
      try {
        await setPersistence(auth, inMemoryPersistence);

        unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
          if (!isMounted) {
            return;
          }

          if (!hasHandledInitialAuthState.current) {
            hasHandledInitialAuthState.current = true;

            if (firebaseUser) {
              await signOut(auth);
              if (!isMounted) {
                return;
              }
              setUser(null);
              setCompanyData(null);
              setIsLoading(false);
              return;
            }
          }

          if (firebaseUser) {
            const profile = await fetchUserProfile(firebaseUser);
            if (!isMounted) {
              return;
            }
            setUser(profile);
          } else {
            setUser(null);
            setCompanyData(null);
          }
          setIsLoading(false);
        });
      } catch (error) {
        console.error('Error initializing auth:', error);
        if (!isMounted) {
          return;
        }
        setUser(null);
        setCompanyData(null);
        setIsLoading(false);
      }
    };

    initializeAuth();

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  // Keep company metadata in sync so new floors/bins appear without a refresh.
  useEffect(() => {
    if (!user?.companyId) {
      setCompanyData(null);
      return;
    }

    const companyRef = ref(db, `companies/${user.companyId}`);
    const unsubscribe = onValue(
      companyRef,
      (snapshot) => {
        if (snapshot.exists()) {
          setCompanyData(snapshot.val() as CompanyData);
          return;
        }

        setCompanyData(fetchCompanyDataFallback(user.companyId));
      },
      (error) => {
        console.error('Error subscribing to company data:', error);
        setCompanyData(fetchCompanyDataFallback(user.companyId));
      }
    );

    return () => unsubscribe();
  }, [user?.companyId]);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      const profile = await fetchUserProfile(credential.user);
      setUser(profile);
      setIsLoading(false);
      return { success: true };
    } catch (error: any) {
      setIsLoading(false);
      let message = 'Login failed. Please try again.';
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        message = 'Invalid email or password. Please try again.';
      } else if (error.code === 'auth/too-many-requests') {
        message = 'Too many failed attempts. Please try again later.';
      }
      return { success: false, error: message };
    }
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setUser(null);
    setCompanyData(null);
  }, []);

  const refreshCompanyData = useCallback(async () => {
    if (user) {
      const data = await fetchCompanyData(user.companyId);
      setCompanyData(data);
    }
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        companyData,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        refreshCompanyData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

const fetchCompanyDataFallback = (companyId: string): CompanyData | null => {
  return getMockCompanyData(companyId);
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
