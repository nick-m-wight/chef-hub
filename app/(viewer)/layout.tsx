import { requireAuth } from "@/lib/auth/utils";
import { redirect } from "next/navigation";
import { Header } from "@/components/layout/header";
import { ViewerNav } from "@/components/viewer/viewer-nav";

export default async function ViewerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAuth();

  // Redirect chefs to their studio
  if (user.profile.role === "chef") {
    redirect("/studio");
  }

  return (
    <>
      <Header />
      <div className="max-w-3xl mx-auto px-4 pt-6">
        <ViewerNav />
      </div>
      {children}
    </>
  );
}
