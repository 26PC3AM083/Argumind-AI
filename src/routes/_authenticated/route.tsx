import { createFileRoute, Outlet } from "@tanstack/react-router";
import { ensureSession } from "@/lib/guest-session";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    // No sign-in required: a guest session is created silently when needed.
    const user = await ensureSession();
    return { user };
  },
  component: () => <Outlet />,
});
