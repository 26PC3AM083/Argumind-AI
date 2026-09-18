import { supabase } from "@/integrations/supabase/client";
import type { User } from "@supabase/supabase-js";

let inFlight: Promise<User> | null = null;
let bootstrapping = false;

/** True while a guest session is being created — used to ignore the
 * resulting SIGNED_IN event so the router isn't invalidated mid-load. */
export function isBootstrappingGuest() {
  return bootstrapping;
}

/** Returns the current user, creating a guest session when there is none.
 * The app requires no sign-in, so every visitor gets a session silently. */
export async function ensureSession(): Promise<User> {
  const { data } = await supabase.auth.getUser();
  if (data.user) return data.user;

  if (!inFlight) {
    bootstrapping = true;
    inFlight = supabase.auth
      .signInAnonymously()
      .then(({ data: guest, error }) => {
        if (error || !guest.user) {
          throw error ?? new Error("Could not start a guest session");
        }
        return guest.user;
      })
      .finally(() => {
        inFlight = null;
        // Release on the next tick, after the SIGNED_IN event has fired.
        setTimeout(() => {
          bootstrapping = false;
        }, 0);
      });
  }
  return inFlight;
}
