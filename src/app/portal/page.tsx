import { notFound } from "next/navigation";
import { PortalClient } from "@/components/ui/portal-client";

export const dynamic = "force-dynamic";
export const metadata = { title: "Client portal · Altraware", robots: { index: false, follow: false } };

export default function PortalPage() {
  if (process.env.DISABLE_ADMIN_DEMO === "true") notFound();
  return <PortalClient />;
}
