import { requireChef } from "@/lib/auth/utils";

export default async function ChefLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireChef();

  return <>{children}</>;
}
