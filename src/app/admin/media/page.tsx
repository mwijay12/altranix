import { AdminGuard } from "@/components/AdminGuard";
import { redirect } from "next/navigation";
import { isAdminPageAuthenticated } from "@/lib/server/admin-auth";
import type { Metadata } from "next";
import { MediaInventory } from "@/components/ui/admin-media-inventory";

export const metadata: Metadata = { title: "Media inventory · Demo", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export default async function MediaInventoryPage() { if (!(await isAdminPageAuthenticated())) redirect("/admin"); return <AdminGuard><MediaInventory /></AdminGuard>; }
