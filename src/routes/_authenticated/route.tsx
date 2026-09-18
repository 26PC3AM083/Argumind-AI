import { createFileRoute, Outlet } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (data.user) return { user: data.user };

    // No sign-in required: silently create a guest session so all
    // features (progress, debates, XP) keep working per visitor.
    const { data: guest, error } = await supabase.auth.signInAnonymously();
    if (error || !guest.user) throw new Error("Could not start a guest session");
    return { user: guest.user };
  },
  component: () => <Outlet />,
});
