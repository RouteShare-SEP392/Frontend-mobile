import React, { createContext, useContext, useState, useEffect } from 'react';
import { authStorage } from '@/lib/storage';
import { useMutation, useLazyQuery } from '@apollo/client/react';
import {
  SIGN_IN,
  SIGN_UP,
  LOGIN_WITH_GOOGLE,
  COMPLETE_GOOGLE_ONBOARDING,
  ME_QUERY,
} from '@/graphql/mutations/auth.mutations';

const TOKEN_KEY = 'routeshare_jwt_token';
const USER_KEY = 'routeshare_user_profile';
const SESSION_VERIFY_TIMEOUT_MS = 12_000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('SESSION_VERIFY_TIMEOUT')), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

export interface User {
  id: string;
  phone: string;
  email?: string | null;
  fullName: string;
  avatarUrl?: string | null;
  bio?: string | null;
  gender?: string | null;
  dateOfBirth?: string | null;
  role: string;
  status: string;
  ratingAsDriver: number;
  ratingAsPassenger: number;
  totalRidesAsDriver: number;
  totalRidesAsPassenger: number;
  isPhoneVerified: boolean;
  isIdentityVerified: boolean;
  isDriverApproved?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GoogleLoginResult {
  requiresOnboarding: boolean;
  tempToken?: string;
  suggestedName?: string;
  suggestedEmail?: string;
  suggestedAvatarUrl?: string;
  user?: User;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signIn: (identifier: string, password: string) => Promise<User>;
  signUp: (input: any) => Promise<User>;
  loginWithGoogle: (idToken: string) => Promise<GoogleLoginResult>;
  completeGoogleOnboarding: (input: any) => Promise<User>;
  signOut: () => Promise<void>;
  updateUserData: (user: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [signInMutation] = useMutation<any>(SIGN_IN);
  const [signUpMutation] = useMutation<any>(SIGN_UP);
  const [loginWithGoogleMutation] = useMutation<any>(LOGIN_WITH_GOOGLE);
  const [completeGoogleOnboardingMutation] = useMutation<any>(COMPLETE_GOOGLE_ONBOARDING);
  const [fetchMe] = useLazyQuery<any>(ME_QUERY, { fetchPolicy: 'network-only' });

  // Bootstrap session from authStorage on startup
  useEffect(() => {
    async function loadSession() {
      try {
        const storedToken = await authStorage.getItem(TOKEN_KEY);
        const storedUser = await authStorage.getItem(USER_KEY);

        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));

          // Silently verify and refresh latest user data
          try {
            const { data } = await withTimeout(
              fetchMe({
                context: {
                  headers: {
                    Authorization: `Bearer ${storedToken}`,
                  },
                },
              }),
              SESSION_VERIFY_TIMEOUT_MS,
            );
            if (data?.me) {
              setUser(data.me);
              await authStorage.setItem(USER_KEY, JSON.stringify(data.me));
            } else {
              // User no longer exists in DB
              setToken(null);
              setUser(null);
              await authStorage.deleteItem(TOKEN_KEY);
              await authStorage.deleteItem(USER_KEY);
            }
          } catch {
            // Token expired or user deleted from DB - clean up invalid session
            console.warn(
              '[RouteShare Auth] Session invalid or user not found in DB. Cleaning up...',
            );
            setToken(null);
            setUser(null);
            await authStorage.deleteItem(TOKEN_KEY);
            await authStorage.deleteItem(USER_KEY);
          }
        }
      } catch (err) {
        console.warn('Error loading auth session:', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setSession = async (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    await authStorage.setItem(TOKEN_KEY, newToken);
    await authStorage.setItem(USER_KEY, JSON.stringify(newUser));
  };

  const signIn = async (identifier: string, password: string): Promise<User> => {
    const { data } = await signInMutation({
      variables: {
        input: { identifier, password },
      },
    });

    const { accessToken, user: loggedUser } = data.signIn;
    await setSession(accessToken, loggedUser);
    return loggedUser;
  };

  const signUp = async (input: any): Promise<User> => {
    const { data } = await signUpMutation({
      variables: { input },
    });

    const { accessToken, user: registeredUser } = data.signUp;
    await setSession(accessToken, registeredUser);
    return registeredUser;
  };

  const loginWithGoogle = async (idToken: string): Promise<GoogleLoginResult> => {
    const { data } = await loginWithGoogleMutation({
      variables: { idToken },
    });

    const res = data.loginWithGoogle;
    if (!res.requiresOnboarding && res.accessToken && res.user) {
      await setSession(res.accessToken, res.user);
    }
    return res;
  };

  const completeGoogleOnboarding = async (input: any): Promise<User> => {
    const { data } = await completeGoogleOnboardingMutation({
      variables: { input },
    });

    const { accessToken, user: completedUser } = data.completeGoogleOnboarding;
    await setSession(accessToken, completedUser);
    return completedUser;
  };

  const signOut = async () => {
    setToken(null);
    setUser(null);
    await authStorage.deleteItem(TOKEN_KEY);
    await authStorage.deleteItem(USER_KEY);
  };

  const updateUserData = (updated: Partial<User>) => {
    if (!user) return;
    const merged = { ...user, ...updated };
    setUser(merged);
    authStorage.setItem(USER_KEY, JSON.stringify(merged));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: Boolean(token && user),
        signIn,
        signUp,
        loginWithGoogle,
        completeGoogleOnboarding,
        signOut,
        updateUserData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
