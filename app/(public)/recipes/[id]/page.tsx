import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/utils";
import { checkRecipeAccess } from "@/lib/data/access";
import { Badge, LikeButton } from "@/components/ui";
import { CookThisButton } from "@/components/recipes/cook-this-button";
import Link from "next/link";
import Image from "next/image";
import { Clock, Users, Lock, ChefHat, ArrowLeft, Flame, PlayCircle, Pencil } from "lucide-react";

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
  video_id: string | null;
  image_url: string | null;
  chef: {
    id: string;
    slug: string;
    profile: { display_name: string | null; username: string } | null;
  } | null;
  video: {
    id: string;
    title: string | null;
    thumbnail_url: string | null;
    mux_playback_id: string | null;
  } | null;
};

const UNIT_ABBREV: Record<string, string> = {
  tablespoon: "tbsp", tablespoons: "tbsp", tbsp: "tbsp",
  teaspoon: "tsp", teaspoons: "tsp", tsp: "tsp",
  cup: "cup", cups: "cup",
  pound: "lb", pounds: "lb", lbs: "lb",
  ounce: "oz", ounces: "oz",
  "fluid ounce": "fl oz", "fluid ounces": "fl oz", "fl oz": "fl oz",
  gram: "g", grams: "g",
  kilogram: "kg", kilograms: "kg",
  milliliter: "ml", milliliters: "ml", millilitre: "ml",
  liter: "L", liters: "L", litre: "L",
  large: "lg", medium: "med", small: "sm",
  package: "pkg", packages: "pkg",
  bunch: "bunch", clove: "clove", cloves: "cloves",
  slice: "slice", slices: "slices",
  pinch: "pinch", handful: "handful",
};

function abbrevUnit(unit: string): string {
  return UNIT_ABBREV[unit.toLowerCase().trim()] ?? unit;
}

export default async function RecipePage({ params }: RecipePageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("recipes")
    .select(`
      id, title, cuisine, prep_time_mins, cook_time_mins, servings,
      ingredients, steps, tags, access, price_cents, points_per_serving,
      like_count, chef_id, published_at, video_id, image_url,
      chef:chefs(id, slug, profile:profiles!chefs_id_fkey(display_name, username)),
      video:videos(id, title, thumbnail_url, mux_playback_id)
    `)
    .eq("id", id)
    .not("published_at", "is", null)
    .single();

  if (error || !data) notFound();

  const recipe = data as unknown as RecipeRow & { like_count: number };
  const user = await getCurrentUser();

  const likeData = user
    ? await supabase.from("likes").select("user_id").eq("user_id", user.id).eq("target_type", "recipe").eq("target_id", id).maybeSingle()
    : { data: null };
  const isLiked = !!likeData.data;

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
  const thumbnail = recipe.image_url ?? recipe.video?.thumbnail_url ?? null;
  const isOwner = user?.id === recipe.chef_id;

  return (
    <div className="min-h-screen pb-20">
      {/* Chef preview bar — only visible to the recipe owner */}
      {isOwner && (
        <div className="bg-raised border-b border-slate flex items-center justify-between px-5 py-2">
          <span className="text-xs font-mono text-muted">Previewing as viewer</span>
          <Link
            href={`/studio/recipes/${recipe.id}/edit`}
            className="inline-flex items-center gap-1.5 text-xs font-mono text-signal hover:text-sky transition-colors"
          >
            <Pencil className="w-3 h-3" />
            Edit recipe
          </Link>
        </div>
      )}

      {thumbnail ? (
        /* Tall hero with image */
        <div className="relative w-full h-64 md:h-[420px] bg-panel overflow-hidden">
          <Image
            src={thumbnail}
            alt={recipe.title}
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/40 to-transparent" />

          {recipe.chef?.slug && (
            <div className="absolute top-5 left-5">
              <Link
                href={`/chef/${recipe.chef.slug}`}
                className="inline-flex items-center gap-1.5 text-ice/80 text-sm hover:text-ice transition-colors bg-bg/50 backdrop-blur-sm px-3 py-1.5 rounded-full"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {chefName}
              </Link>
            </div>
          )}

          <div className="absolute bottom-0 left-0 right-0 px-5 pb-6 md:px-10">
            <div className="max-w-3xl mx-auto">
              <div className="flex flex-wrap gap-1.5 mb-3">
                {recipe.cuisine && <Badge variant="cuisine">{recipe.cuisine}</Badge>}
                {tags.map((tag) => (
                  <span key={tag} className="text-[11px] font-mono text-muted bg-bg/60 backdrop-blur-sm border border-raised/50 px-2 py-0.5 rounded">
                    {tag}
                  </span>
                ))}
              </div>
              <h1 className="text-3xl md:text-5xl font-serif font-bold text-ice leading-tight drop-shadow-lg">
                {recipe.title}
              </h1>
              <div className="flex items-center gap-2 mt-2">
                <ChefHat className="w-3.5 h-3.5 text-muted" />
                <Link href={`/chef/${recipe.chef?.slug}`} className="text-mid hover:text-ice transition-colors text-sm">
                  by {chefName}
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Compact header — no image */
        <div className="max-w-3xl mx-auto px-5 md:px-10 pt-8 pb-2">
          {recipe.chef?.slug && (
            <Link
              href={`/chef/${recipe.chef.slug}`}
              className="inline-flex items-center gap-1.5 text-muted text-sm hover:text-mid transition-colors mb-5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to {chefName}
            </Link>
          )}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {recipe.cuisine && <Badge variant="cuisine">{recipe.cuisine}</Badge>}
            {tags.map((tag) => (
              <span key={tag} className="text-[11px] font-mono text-muted bg-raised border border-raised px-2 py-0.5 rounded">
                {tag}
              </span>
            ))}
          </div>
          <h1 className="text-3xl md:text-5xl font-serif font-bold text-ice leading-tight">
            {recipe.title}
          </h1>
          <div className="flex items-center gap-2 mt-3">
            <ChefHat className="w-3.5 h-3.5 text-muted" />
            <Link href={`/chef/${recipe.chef?.slug}`} className="text-mid hover:text-ice transition-colors text-sm">
              by {chefName}
            </Link>
          </div>
        </div>
      )}

      {/* Meta strip */}
      <div className="border-b border-raised bg-deep">
        <div className="max-w-3xl mx-auto px-5 md:px-10 py-4 flex items-center gap-6 overflow-x-auto scrollbar-none">
          {recipe.prep_time_mins != null && (
            <div className="flex items-center gap-2 shrink-0">
              <Clock className="w-3.5 h-3.5 text-muted" />
              <span className="text-muted font-mono text-xs uppercase tracking-wider">Prep</span>
              <span className="text-ice text-sm font-medium">{recipe.prep_time_mins}m</span>
            </div>
          )}
          {recipe.cook_time_mins != null && (
            <div className="flex items-center gap-2 shrink-0">
              <Clock className="w-3.5 h-3.5 text-amber" />
              <span className="text-muted font-mono text-xs uppercase tracking-wider">Cook</span>
              <span className="text-ice text-sm font-medium">{recipe.cook_time_mins}m</span>
            </div>
          )}
          {totalMins > 0 && (
            <div className="flex items-center gap-2 shrink-0 pl-4 border-l border-raised">
              <span className="text-muted font-mono text-xs uppercase tracking-wider">Total</span>
              <span className="text-ice text-sm font-semibold">{totalMins}m</span>
            </div>
          )}
          {recipe.servings != null && (
            <div className="flex items-center gap-2 shrink-0">
              <Users className="w-3.5 h-3.5 text-muted" />
              <span className="text-muted font-mono text-xs uppercase tracking-wider">Serves</span>
              <span className="text-ice text-sm font-medium">{recipe.servings}</span>
            </div>
          )}
          {recipe.points_per_serving != null && (
            <div className="flex items-center gap-2 shrink-0 text-amber">
              <Flame className="w-3.5 h-3.5" />
              <span className="font-mono text-xs">{recipe.points_per_serving} pts/serving</span>
            </div>
          )}
          <div className="ml-auto shrink-0">
            <LikeButton
              targetType="recipe"
              targetId={recipe.id}
              initialCount={recipe.like_count ?? 0}
              initialLiked={isLiked}
              isAuthed={!!user}
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-5 md:px-10 pt-10">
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
                {recipe.access === "subscribers" ? `Subscribe to ${chefName}` : "Go to Chef Profile"}
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-12">
            {/* Ingredients */}
            {ingredients.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-2xl font-serif font-bold text-ice">Ingredients</h2>
                  <CookThisButton recipeId={recipe.id} servings={recipe.servings} />
                </div>
                <div className="bg-panel border border-raised rounded-2xl overflow-hidden">
                  <table className="w-full">
                    <tbody>
                      {ingredients.map((ing, i) => (
                        <tr
                          key={i}
                          className="border-b border-raised last:border-0 hover:bg-raised/40 transition-colors"
                        >
                          <td className="pl-5 pr-3 py-3 text-right text-signal font-mono text-base font-semibold align-baseline whitespace-nowrap w-px">
                            {ing.qty}
                          </td>
                          <td className="pr-4 py-3 text-muted font-mono text-xs align-baseline whitespace-nowrap w-px">
                            {abbrevUnit(ing.unit)}
                          </td>
                          <td className="pr-5 py-3 text-ice text-sm align-baseline">
                            {ing.name}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Steps */}
            {steps.length > 0 && (
              <section>
                <h2 className="text-2xl font-serif font-bold text-ice mb-5">Instructions</h2>
                <ol className="space-y-5">
                  {steps.map((step) => (
                    <li key={step.step_number} className="flex gap-5">
                      <span className="w-8 h-8 rounded-full bg-signal/15 text-signal font-mono text-sm flex items-center justify-center shrink-0 mt-0.5">
                        {step.step_number}
                      </span>
                      <p className="text-mid leading-relaxed pt-1 text-[15px]">
                        {step.instruction}
                      </p>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* Linked video */}
            {recipe.video && (
              <section>
                <h2 className="text-2xl font-serif font-bold text-ice mb-4">Watch the video</h2>
                <Link
                  href={`/watch/${recipe.video.id}`}
                  className="group flex items-center gap-0 bg-panel border border-raised hover:border-slate rounded-2xl overflow-hidden transition-colors"
                >
                  <div className="relative w-36 h-24 shrink-0 bg-raised overflow-hidden">
                    {recipe.video.thumbnail_url ? (
                      <Image
                        src={recipe.video.thumbnail_url}
                        alt={recipe.video.title ?? "Recipe video"}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-raised to-slate" />
                    )}
                    <div className="absolute inset-0 flex items-center justify-center bg-bg/30">
                      <PlayCircle className="w-9 h-9 text-white drop-shadow-lg" />
                    </div>
                  </div>
                  <div className="flex-1 px-5 py-4">
                    <p className="text-xs font-mono text-muted uppercase tracking-wider mb-1">Full video</p>
                    <p className="text-ice font-medium leading-snug">
                      {recipe.video.title ?? recipe.title}
                    </p>
                    <p className="text-muted text-xs mt-1">by {chefName}</p>
                  </div>
                </Link>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
