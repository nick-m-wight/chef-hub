import { getCurrentUser } from "@/lib/auth/utils";
import { Button } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function ChefStudio() {
  const user = await getCurrentUser();

  if (!user || !user.chef) {
    redirect("/");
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
            Chef Studio
          </h1>
          <p className="text-mid mb-2">
            Welcome, Chef {user.profile.display_name || user.profile.username}!
          </p>
          <p className="text-sm text-mid mb-6">
            {user.chef.is_approved
              ? "Your chef account is approved. Start streaming!"
              : "Your chef account is pending approval."}
          </p>

          <div className="space-y-4">
            <Button variant="primary" disabled={!user.chef.is_approved}>
              Go Live
            </Button>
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
