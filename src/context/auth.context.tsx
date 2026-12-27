import { clearBoardingCodes } from '@/lib/boarding-code-cache';
import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { CombinedGraphQLErrors, ServerError } from '@apollo/client/errors';
import { authStorage } from '@/lib/storage';
import { useApolloClient, useMutation, useLazyQuery } from '@apollo/client/react';
import { sessionBoundary } from '@/graphql/session-boundary';
import { subscribeAccountLocked } from '@/lib/account-lock';
import { clearAiAssistantSession } from '@/hooks/use-ai-assistant';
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

function withTimeout<T>(promise: Promise<T>, ms: number, controller: AbortController): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('SESSION_VERIFY_TIMEOUT'));
      controller.abort();
    }, ms);
    const cancelled = () => {
      clearTimeout(timer);
      reject(new Error('SESSION_VERIFY_CANCELLED'));
    };
    controller.signal.addEventListener('abort', cancelled, { once: true });
    promise.then(
      (value) => {
        clearTimeout(timer);
        controller.signal.removeEventListener('abort', cancelled);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        controller.signal.removeEventListener('abort', cancelled);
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
  reviewCountAsDriver?: number;
  reviewCountAsPassenger?: number;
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
  const client = useApolloClient();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const sessionVersion = useRef(0);
  const bootstrapRequest = useRef<AbortController | null>(null);
  const storageWrites = useRef(Promise.resolve());
  const persist = (write: () => Promise<void>) => {
    const next = storageWrites.current.catch(() => {}).then(write);
    storageWrites.current = next;
    return next;
  };

  const [signInMutation] = useMutation<any>(SIGN_IN);
  const [signUpMutation] = useMutation<any>(SIGN_UP);
  const [loginWithGoogleMutation] = useMutation<any>(LOGIN_WITH_GOOGLE);
  const [completeGoogleOnboardingMutation] = useMutation<any>(COMPLETE_GOOGLE_ONBOARDING);
  const [fetchMe] = useLazyQuery<any>(ME_QUERY, { fetchPolicy: 'network-only' });

  // Bootstrap session from authStorage on startup
  useEffect(() => {
    let active = true;
    const version = sessionVersion.current;
    const controller = new AbortController();
    bootstrapRequest.current = controller;
    const current = () => active && version === sessionVersion.current;
    const clearInvalidSession = async () => {
      if (!current()) return;
      clearAiAssistantSession();
      const boundary = sessionBoundary.begin();
      setToken(null);
      setUser(null);
      try {
        await client.clearStore();
        await persist(async () => {
          if (!current()) return;
          await authStorage.deleteItem(TOKEN_KEY);
          await authStorage.deleteItem(USER_KEY);
        });
      } finally {
        sessionBoundary.finish(boundary);
      }
    };
    async function loadSession() {
      try {
        const storedToken = await authStorage.getItem(TOKEN_KEY);
        const storedUser = await authStorage.getItem(USER_KEY);
        if (!current()) return;

        if (storedToken && storedUser) {
          const cachedUser = JSON.parse(storedUser);

          // Silently verify and refresh latest user data
          try {
            const { data } = await withTimeout(
              fetchMe({
                context: {
                  fetchOptions: { signal: controller.signal },
                  headers: {
                    Authorization: `Bearer ${storedToken}`,
                  },
                },
              }),
              SESSION_VERIFY_TIMEOUT_MS,
              controller,
            );
            if (!current()) return;
            if (data?.me) {
              setToken(storedToken);
              setUser(data.me);
              await persist(async () => {
                if (current()) await authStorage.setItem(USER_KEY, JSON.stringify(data.me));
              });
            } else if (data?.me === null) {
              await clearInvalidSession();
            } else {
              setToken(storedToken);
              setUser(cachedUser);
            }
          } catch (error) {
            if (!current()) return;
            const rejected = CombinedGraphQLErrors.is(error)
              ? error.errors.some(
                  (e) => e.extensions?.code === 'UNAUTHENTICATED' || e.extensions?.status === 401,
                )
              : ServerError.is(error) && error.statusCode === 401;
            if (rejected) {
              await clearInvalidSession();
            } else {
              // Keep the stored session through a temporary outage.
              setToken(storedToken);
              setUser(cachedUser);
            }
          }
        }
      } catch {
        console.warn('Không thể khôi phục phiên đăng nhập.');
      } finally {
        if (current()) setIsLoading(false);
      }
    }

    loadSession();
    return () => {
      active = false;
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // An admin can lock the account while the app is open.
  useEffect(
    () =>
      subscribeAccountLocked(() =>
        setUser((current) =>
          current && current.status !== 'SUSPENDED' ? { ...current, status: 'SUSPENDED' } : current,
        ),
      ),
    [],
  );

  const setSession = async (newToken: string, newUser: User) => {
    clearAiAssistantSession();
    const version = ++sessionVersion.current;
    bootstrapRequest.current?.abort();
    const boundary = sessionBoundary.begin();
    setIsLoading(true);
    setToken(null);
    setUser(null);
    try {
      await client.clearStore();
      await persist(async () => {
        if (version !== sessionVersion.current) return;
        await authStorage.setItem(TOKEN_KEY, newToken);
        await authStorage.setItem(USER_KEY, JSON.stringify(newUser));
      });
      if (version !== sessionVersion.current) return;
      sessionBoundary.finish(boundary);
      setToken(newToken);
      setUser(newUser);
    } catch (cause) {
      // Fail closed: a partial secure-store write must not authorize guest requests.
      await persist(async () => {
        if (version !== sessionVersion.current) return;
        await authStorage.deleteItem(TOKEN_KEY);
        await authStorage.deleteItem(USER_KEY);
      });
      sessionBoundary.finish(boundary);
      throw cause;
    } finally {
      if (version === sessionVersion.current) setIsLoading(false);
    }
  };

  const signIn = async (identifier: string, password: string): Promise<User> => {
    const version = sessionVersion.current;
    const { data } = await signInMutation({
      variables: {
        input: { identifier, password },
      },
    });

    const { accessToken, user: loggedUser } = data.signIn;
    if (version !== sessionVersion.current) throw new Error('Phiên đăng nhập đã thay đổi.');
    await setSession(accessToken, loggedUser);
    return loggedUser;
  };

  const signUp = async (input: any): Promise<User> => {
    const version = sessionVersion.current;
    const { data } = await signUpMutation({
      variables: { input },
    });

    const { accessToken, user: registeredUser } = data.signUp;
    if (version !== sessionVersion.current) throw new Error('Phiên đăng nhập đã thay đổi.');
    await setSession(accessToken, registeredUser);
    return registeredUser;
  };

  const loginWithGoogle = async (idToken: string): Promise<GoogleLoginResult> => {
    const version = sessionVersion.current;
    const { data } = await loginWithGoogleMutation({
      variables: { idToken },
    });

    const res = data.loginWithGoogle;
    if (version !== sessionVersion.current) throw new Error('Phiên đăng nhập đã thay đổi.');
    if (!res.requiresOnboarding && res.accessToken && res.user) {
      await setSession(res.accessToken, res.user);
    }
    return res;
  };

  const completeGoogleOnboarding = async (input: any): Promise<User> => {
    const version = sessionVersion.current;
    const { data } = await completeGoogleOnboardingMutation({
      variables: { input },
    });

    const { accessToken, user: completedUser } = data.completeGoogleOnboarding;
    if (version !== sessionVersion.current) throw new Error('Phiên đăng nhập đã thay đổi.');
    await setSession(accessToken, completedUser);
    return completedUser;
  };

  const signOut = async () => {
    clearAiAssistantSession();
    const version = ++sessionVersion.current;
    bootstrapRequest.current?.abort();
    const boundary = sessionBoundary.begin();
    setToken(null);
    setUser(null);
    setIsLoading(true);
    try {
      await client.clearStore();
      await persist(async () => {
        if (version !== sessionVersion.current) return;
        await authStorage.deleteItem(TOKEN_KEY);
        await authStorage.deleteItem(USER_KEY);
      });
      if (user?.id) await clearBoardingCodes(user.id);
    } finally {
      sessionBoundary.finish(boundary);
      if (version === sessionVersion.current) setIsLoading(false);
    }
  };

  const updateUserData = (updated: Partial<User>) => {
    if (!user) return;
    const merged = { ...user, ...updated };
    setUser(merged);
    const version = sessionVersion.current;
    void persist(async () => {
      if (version === sessionVersion.current)
        await authStorage.setItem(USER_KEY, JSON.stringify(merged));
    });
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

export function useOptionalAuth() {
  return useContext(AuthContext);
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
