import type { ReactNode } from "react";
import { notFound } from "next/navigation";

// Evaluate the opt-out on the server per request, including production previews.
export const dynamic = "force-dynamic";

export default function AdminDemoLayout({ children }: { children: ReactNode }) {
  if (process.env.DISABLE_ADMIN_DEMO === "true") notFound();
  return children;
}
