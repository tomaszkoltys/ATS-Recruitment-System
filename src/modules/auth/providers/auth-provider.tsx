import type { PropsWithChildren } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { createContext, useEffect, useMemo, useState } from "react";
import {
  getCurrentSession,
  onAuthStateChange,
  signOutUser,
} from "@/modules/auth/api/auth-api";

type AuthContextValue = {
  isLoading: boolean;
  session: Session | null;
  user: User | null;
  signOut: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const [isLoading, setIsLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    let isMounted = true;

    getCurrentSession()
      .then(({ data }) => {
        if (!isMounted) {
          return;
        }

        setSession(data.session);
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    const {
      data: { subscription },
    } = onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setIsLoading(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const value = useMemo(
    () => ({
      isLoading,
      session,
      user: session?.user ?? null,
      signOut: async () => {
        await signOutUser();
      },
    }),
    [isLoading, session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
