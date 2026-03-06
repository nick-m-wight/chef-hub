import { requireAuth } from "@/lib/auth/utils";
import { redirect } from "next/navigation";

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

  return <>{children}</>;
}
