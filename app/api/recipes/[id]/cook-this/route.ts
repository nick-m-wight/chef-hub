import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/utils";

interface Params { params: Promise<{ id: string }> }

const schema = z.object({
  provider: z.enum(["instacart", "doordash"]),
  servings_multiplier: z.number().min(0.5).max(10).default(1),
});

type Ingredient = { qty: string; unit: string; name: string };

function buildInstacartUrl(ingredients: Ingredient[]): string {
  const items = ingredients
    .map((i) => encodeURIComponent(`${i.qty} ${i.unit} ${i.name}`.trim()))
    .join(",");
  return `https://www.instacart.com/store/checkout_v3?partner_name=chefhub&items=${items}`;
}

function buildDoorDashUrl(ingredients: Ingredient[]): string {
  const query = ingredients.map((i) => i.name).join(", ");
  return `https://www.doordash.com/grocery/?utm_source=chefhub&q=${encodeURIComponent(query)}`;
}

export async function POST(req: NextRequest, { params }: Params) {
  const { id } = await params;

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid data" }, { status: 400 });
  }

  const { provider, servings_multiplier } = parsed.data;
  const supabase = await createClient();

  const { data: recipe } = await supabase
    .from("recipes")
    .select("id, chef_id, title, ingredients, servings, price_cents")
    .eq("id", id)
    .maybeSingle();

  if (!recipe) return NextResponse.json({ error: "Recipe not found" }, { status: 404 });

  const ingredients = (recipe.ingredients as Ingredient[]) ?? [];

  // Scale ingredient quantities by servings multiplier
  const scaled = ingredients.map((ing) => {
    const qty = parseFloat(ing.qty);
    const scaledQty = isNaN(qty) ? ing.qty : String(Math.round(qty * servings_multiplier * 10) / 10);
    return { ...ing, qty: scaledQty };
  });

  const redirectUrl = provider === "instacart"
    ? buildInstacartUrl(scaled)
    : buildDoorDashUrl(scaled);

  // Log kit order (best-effort, don't fail if it errors)
  const user = await getCurrentUser();
  const ingredientEst = Math.round((recipe.price_cents ?? 2500) * servings_multiplier);

  await supabase.from("kit_orders").insert({
    viewer_id: user?.id ?? "00000000-0000-0000-0000-000000000000",
    chef_id: recipe.chef_id,
    delivery_provider: provider,
    ingredient_total_cents: ingredientEst,
    kit_fee_cents: 599,
    chef_royalty_cents: 90,
    status: "pending",
  }).then(() => {});

  return NextResponse.json({ redirectUrl });
}
