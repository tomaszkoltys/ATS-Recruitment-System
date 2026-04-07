import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { signInWithEmail } from "@/modules/auth/api/auth-api";
import { AuthForm } from "@/modules/auth/components/auth-form";
import { AuthShell } from "@/modules/auth/components/auth-shell";
import { useAuth } from "@/modules/auth/hooks/use-auth";

type LocationState = {
  from?: {
    pathname?: string;
  };
};

export function LoginPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  if (user) {
    return <Navigate replace to="/" />;
  }

  async function handleLogin(values: { email: string; password: string }) {
    setIsSubmitting(true);

    try {
      const { data, error } = await signInWithEmail(values.email, values.password);

      if (error) {
        throw error;
      }

      if (!data.user) {
        throw new Error("No user returned from Supabase.");
      }

      const state = location.state as LocationState | null;
      const redirectTo = state?.from?.pathname ?? "/";

      navigate(redirectTo, { replace: true });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Sign in"
      description="Use your team credentials to access the recruitment dashboard."
      footerText="No account yet?"
      footerLinkLabel="Create one"
      footerLinkTo="/register"
    >
      <AuthForm isSubmitting={isSubmitting} onSubmit={handleLogin} />
    </AuthShell>
  );
}
