import { AdminGuard } from "@/components/AdminGuard";
import { redirect } from "next/navigation";
import CorbelDashboard from "@/components/ui/corbel-sales-dashboard";
import { isAdminPageAuthenticated } from "@/lib/server/admin-auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Studio workspace", robots: { index: false, follow: false } };
export default async function AdminWorkspacePage() {
  if (!(await isAdminPageAuthenticated())) redirect("/admin");
  return <AdminGuard><CorbelDashboard/></AdminGuard>;
}
