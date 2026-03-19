import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth/utils";
import { AdminSidebar } from "@/components/admin/admin-sidebar";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireRole("admin");

  return (
    <div className="flex min-h-screen">
      <AdminSidebar />
      <div className="flex-1 min-w-0 bg-bg">{children}</div>
    </div>
  );
}
