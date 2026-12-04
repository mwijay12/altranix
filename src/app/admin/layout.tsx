import type { ReactNode } from "react";
import { notFound } from "next/navigation";

/** Demo only. Do not serve the unauthenticated workspace or previews in production builds. */
export default function AdminDemoLayout({ children }: { children: ReactNode }) {
  if (process.env.NODE_ENV === "production") notFound();
  return children;
}
