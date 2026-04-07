import { AppProviders } from "@/app/providers";
import { AppRouter } from "@/app/router";
import { supabase } from "@/services/supabase";

console.log("APP SUPABASE", supabase);

export default function App() {
  return (
    <AppProviders>
      <AppRouter />
    </AppProviders>
  );
}
