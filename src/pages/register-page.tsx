import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { signUpWithEmail } from "@/modules/auth/api/auth-api";
import { AuthForm } from "@/modules/auth/components/auth-form";
import { AuthShell } from "@/modules/auth/components/auth-shell";
import { useAuth } from "@/modules/auth/hooks/use-auth";

export function RegisterPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const navigate = useNavigate();
  const { user } = useAuth();

  if (user) {
    return <Navigate replace to="/" />;
  }

  async function handleRegister(values: { email: string; password: string }) {
    setIsSubmitting(true);
    setSuccessMessage(null);

    try {
      const { data, error } = await signUpWithEmail(values.email, values.password);

      if (error) {
        throw error;
      }

      if (data.session) {
        navigate("/", { replace: true });
        return;
      }

      setSuccessMessage(
        "Account created. If email confirmation is enabled, check your inbox before signing in.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Create account"
      description="Set up your first recruiter account for the ATS workspace."
      footerText="Already have an account?"
      footerLinkLabel="Sign in"
      footerLinkTo="/login"
    >
      <div className="space-y-4">
        <AuthForm isRegister isSubmitting={isSubmitting} onSubmit={handleRegister} />

        {successMessage ? (
          <p className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {successMessage}
          </p>
        ) : null}

        <p className="text-xs leading-6 text-slate-500">
          After registration you can go back to{" "}
          <Link className="font-semibold underline" to="/login">
            sign in
          </Link>
          .
        </p>
      </div>
    </AuthShell>
  );
}
