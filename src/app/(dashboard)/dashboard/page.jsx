import { redirect } from "next/navigation";
import { getSession } from "@/lib/core/server";
import { normalizeRole } from "@/lib/api";

export default async function DashboardIndexPage() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login?callbackUrl=/dashboard");
  }

  const role = normalizeRole(session.user.role);
  if (role === "admin") redirect("/dashboard/admin");
  if (role === "storeManager") redirect("/dashboard/manager");
  redirect("/dashboard/customer");
}
