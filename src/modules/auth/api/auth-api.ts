import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/services/supabase";

function getSupabaseClient() {
  if (!supabase) {
    throw new Error("Missing Supabase environment variables.");
  }

  return supabase;
}

export async function signInWithEmail(email: string, password: string) {
  return getSupabaseClient().auth.signInWithPassword({
    email,
    password,
  });
}

export async function signUpWithEmail(email: string, password: string) {
  return getSupabaseClient().auth.signUp({
    email,
    password,
  });
}

export async function signOutUser() {
  return getSupabaseClient().auth.signOut();
}

export async function getCurrentSession() {
  return getSupabaseClient().auth.getSession();
}

export function onAuthStateChange(
  callback: (event: string, session: Session | null) => void,
) {
  return getSupabaseClient().auth.onAuthStateChange(
    (event, session: Session | null) => {
      callback(event, session);
    },
  );
}
