import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/utils";
import { checkRecipeAccess } from "@/lib/data/access";
import { Badge } from "@/components/ui";
import { CookThisButton } from "@/components/recipes/cook-this-button";
import Link from "next/link";
import { Clock, Users, Lock, ChefHat, ArrowLeft, Flame } from "lucide-react";

interface RecipePageProps {
  params: Promise<{ id: string }>;
}

type Ingredient = { qty: string; unit: string; name: string };
type RecipeStep = { step_number: number; instruction: string };

type RecipeRow = {
  id: string;
  title: string;
  cuisine: string | null;
  prep_time_mins: number | null;
  cook_time_mins: number | null;
  servings: number | null;
  ingredients: Ingredient[];
  steps: RecipeStep[];
  tags: string[] | null;
  access: string | null;
  price_cents: number | null;
  points_per_serving: number | null;
  chef_id: string;
  published_at: string | null;
  chef: {
    id: string;
    slug: string;
    profile: {
      display_name: string | null;
      username: string;
    } | null;
  } | null;
};

export default async function RecipePage({ params }: RecipePageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("recipes")
    .select(`
      id, title, cuisine, prep_time_mins, cook_time_mins, servings,
      ingredients, steps, tags, access, price_cents, points_per_serving, chef_id, published_at,
      chef:chefs(id, slug, profile:profiles!chefs_id_fkey(display_name, username))
    `)
    .eq("id", id)
    .not("published_at", "is", null)
    .single();

  if (error || !data) {
    notFound();
  }

  const recipe = data as unknown as RecipeRow;
  const user = await getCurrentUser();

  const chefName =
    recipe.chef?.profile?.display_name ||
    recipe.chef?.profile?.username ||
    "Chef";

  const access = await checkRecipeAccess(
    recipe.id,
    recipe.access,
    recipe.price_cents,
    recipe.chef_id,
    user?.id,
  );

  const ingredients = recipe.ingredients ?? [];
  const steps = recipe.steps ?? [];
  const tags = recipe.tags ?? [];
  const totalMins = (recipe.prep_time_mins ?? 0) + (recipe.cook_time_mins ?? 0);

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-10 max-w-3xl">
        {/* Back link */}
        {recipe.chef?.slug && (
          <Link
            href={`/chef/${recipe.chef.slug}`}
            className="inline-flex items-center gap-2 text-muted text-sm hover:text-mid transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to {chefName}
          </Link>
        )}

        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-2 mb-4">
            {recipe.cuisine && <Badge variant="cuisine">{recipe.cuisine}</Badge>}
            {tags.map((tag) => (
              <span
                key={tag}
                className="text-xs font-mono text-muted bg-raised border border-raised px-2 py-1 rounded"
              >
                {tag}
              </span>
            ))}
          </div>

          <h1 className="text-4xl md:text-5xl font-serif font-bold text-ice mb-4">
            {recipe.title}
          </h1>

          <div className="flex items-center gap-2 mb-6">
            <ChefHat className="w-4 h-4 text-muted" />
            <Link
              href={`/chef/${recipe.chef?.slug}`}
              className="text-mid hover:text-ice transition-colors text-sm"
            >
              by {chefName}
            </Link>
          </div>

          {/* Meta strip */}
          <div className="flex items-center gap-6 text-sm text-mid flex-wrap">
            {recipe.prep_time_mins && (
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                <span>Prep {recipe.prep_time_mins} min</span>
              </div>
            )}
            {recipe.cook_time_mins && (
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber" />
                <span>Cook {recipe.cook_time_mins} min</span>
              </div>
            )}
            {totalMins > 0 && (
              <div className="flex items-center gap-1.5 font-medium text-ice">
                <span>Total {totalMins} min</span>
              </div>
            )}
            {recipe.servings && (
              <div className="flex items-center gap-1.5">
                <Users className="w-4 h-4" />
                <span>Serves {recipe.servings}</span>
              </div>
            )}
            {recipe.points_per_serving != null && (
              <div className="flex items-center gap-1.5 text-amber">
                <Flame className="w-4 h-4" />
                <span className="font-medium">{recipe.points_per_serving} pts / serving</span>
              </div>
            )}
          </div>
        </div>

        {/* Access gate */}
        {!access.hasAccess ? (
          <div className="bg-panel border border-raised rounded-2xl p-10 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-raised flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5 text-muted" />
            </div>
            <p className="text-ice font-medium">
              {recipe.access === "subscribers"
                ? "This recipe is for subscribers only"
                : "This recipe requires a purchase"}
            </p>
            <p className="text-mid text-sm max-w-xs mx-auto">
              {recipe.access === "subscribers"
                ? `Subscribe to ${chefName}'s channel to access this recipe and all their subscriber content.`
                : `Purchase this recipe for $${((recipe.price_cents ?? 0) / 100).toFixed(2)}.`}
            </p>
            {recipe.chef?.slug && (
              <Link
                href={`/chef/${recipe.chef.slug}`}
                className="inline-block mt-2 px-5 py-2.5 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors"
              >
                {recipe.access === "subscribers"
                  ? `Subscribe to ${chefName}`
                  : "Go to Chef Profile"}
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-10">
            {/* Ingredients */}
            {ingredients.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-2xl font-serif font-bold text-ice">Ingredients</h2>
                  <CookThisButton recipeId={recipe.id} servings={recipe.servings} />
                </div>
                <ul className="space-y-2">
                  {ingredients.map((ing, i) => (
                    <li
                      key={i}
                      className="flex items-baseline gap-3 py-2 border-b border-raised last:border-0"
                    >
                      <span className="text-signal font-mono text-sm shrink-0 w-16 text-right">
                        {ing.qty} {ing.unit}
                      </span>
                      <span className="text-ice">{ing.name}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Steps */}
            {steps.length > 0 && (
              <section>
                <h2 className="text-2xl font-serif font-bold text-ice mb-5">Instructions</h2>
                <ol className="space-y-6">
                  {steps.map((step) => (
                    <li key={step.step_number} className="flex gap-4">
                      <span className="w-8 h-8 rounded-full bg-signal/15 text-signal font-mono text-sm flex items-center justify-center shrink-0 mt-0.5">
                        {step.step_number}
                      </span>
                      <p className="text-mid leading-relaxed pt-1">{step.instruction}</p>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
