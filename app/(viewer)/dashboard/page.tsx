import { getCurrentUser } from "@/lib/auth/utils";
import { Button } from "@/components/ui";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function ViewerDashboard() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/sign-in");
  }

  const handleSignOut = async () => {
    "use server";
    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect("/");
  };

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-panel rounded-lg border border-raised p-8">
          <h1 className="text-3xl font-serif font-bold mb-4">
            Welcome, {user.profile.display_name || user.profile.username}!
          </h1>
          <p className="text-mid mb-6">
            This is your viewer dashboard. Start exploring chefs and content.
          </p>

          <div className="space-y-4">
            <Link href="/">
              <Button variant="primary">Browse Chefs</Button>
            </Link>
            <form action={handleSignOut}>
              <Button type="submit" variant="ghost">
                Sign Out
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
