import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

if (process.env.NODE_ENV === 'production') {
  throw new Error('Dev seed route loaded in production — this should never happen')
}

const MUX_TEST_PLAYBACK_ID = 'DS00Spx1CV902MCtPj5WknGlR102V5HFkDe'

export async function POST(req: NextRequest) {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not available in production' }, { status: 403 })
  }

  const { type } = await req.json()
  const supabase = await createClient()

  // Get first available chef to attach data to
  const { data: chef } = await supabase
    .from('chefs')
    .select('id, slug')
    .eq('is_approved', true)
    .limit(1)
    .single()

  if (!chef) {
    return NextResponse.json({ error: 'No approved chef found. Create a chef account first.' }, { status: 400 })
  }

  switch (type) {
    case 'videos': {
      const { error } = await supabase.from('videos').insert([
        {
          chef_id: chef.id,
          title: 'Handmade Pasta from Scratch',
          description: 'Learn to make fresh tagliatelle with just flour and eggs.',
          cuisine: 'Italian',
          tier: 'free',
          mux_playback_id: MUX_TEST_PLAYBACK_ID,
          view_count: 142,
          published_at: new Date().toISOString(),
        },
        {
          chef_id: chef.id,
          title: 'Perfect Sear Technique',
          description: 'Pro-level crust on any protein — steak, salmon, tofu.',
          cuisine: 'American',
          tier: 'signature',
          price_cents: 499,
          mux_playback_id: MUX_TEST_PLAYBACK_ID,
          view_count: 89,
          published_at: new Date().toISOString(),
        },
        {
          chef_id: chef.id,
          title: 'Thai Green Curry Masterclass',
          description: 'Authentic green curry from paste — no shortcuts.',
          cuisine: 'Thai',
          tier: 'free',
          mux_playback_id: MUX_TEST_PLAYBACK_ID,
          view_count: 310,
          published_at: new Date().toISOString(),
        },
        {
          chef_id: chef.id,
          title: 'French Mother Sauces',
          description: 'Béchamel, velouté, espagnole, hollandaise, and tomat.',
          cuisine: 'French',
          tier: 'tasting',
          price_cents: 999,
          mux_playback_id: MUX_TEST_PLAYBACK_ID,
          view_count: 201,
          published_at: new Date().toISOString(),
        },
      ])
      if (error) return NextResponse.json({ error: error.message }, { status: 500 })
      return NextResponse.json({ ok: true, message: '4 videos added' })
    }

    case 'merch': {
      const { error } = await supabase.from('merch').insert([
        {
          chef_id: chef.id,
          title: 'ChefHub Classic Apron',
          description: 'Heavy-duty cotton canvas apron with adjustable neck strap.',
          fulfillment: 'printful',
          product_type: 'apparel',
          price_cents: 4500,
          tag_label: 'Bestseller',
          is_featured: true,
          published_at: new Date().toISOString(),
        },
        {
          chef_id: chef.id,
          title: 'Dev Chef Signature Mug',
          description: '15oz ceramic mug. Dishwasher safe.',
          fulfillment: 'printful',
          product_type: 'other',
          price_cents: 1800,
          is_featured: false,
          published_at: new Date().toISOString(),
        },
        {
          chef_id: chef.id,
          title: 'My Cookbook: 100 Recipes',
          description: 'Signed hardcover edition.',
          fulfillment: 'external',
          product_type: 'books',
          price_cents: 3500,
          external_url: 'https://example.com/cookbook',
          tag_label: 'New',
          is_featured: false,
          published_at: new Date().toISOString(),
        },
      ])
      if (error) return NextResponse.json({ error: error.message }, { status: 500 })
      return NextResponse.json({ ok: true, message: '3 merch items added' })
    }

    case 'partner_listings': {
      // Get the first profile to use as imported_by
      const { data: profile } = await supabase
        .from('profiles')
        .select('id')
        .limit(1)
        .single()

      if (!profile) return NextResponse.json({ error: 'No profile found' }, { status: 400 })

      const { error } = await supabase.from('partner_listings').insert([
        {
          imported_by: profile.id,
          title: 'Made In 10" Stainless Frying Pan',
          description: 'Five-ply stainless steel. Professional grade.',
          brand: 'Made In',
          brand_slug: 'made-in',
          category: 'cookware',
          price_cents: 11900,
          product_url: 'https://madeincookware.com',
          tag_label: 'As seen on ChefHub',
          is_featured: true,
          status: 'active',
        },
        {
          imported_by: profile.id,
          title: 'Hedley & Bennett Classic Apron',
          description: 'The chef\'s apron. Canvas + waxed cotton.',
          brand: 'Hedley & Bennett',
          brand_slug: 'hedley-bennett',
          category: 'apparel',
          price_cents: 9500,
          product_url: 'https://hedleyandbennett.com',
          is_featured: false,
          status: 'active',
        },
        {
          imported_by: profile.id,
          title: 'Wüsthof Classic 8" Chef\'s Knife',
          description: 'Forged high-carbon stainless steel. Full tang.',
          brand: 'Wüsthof',
          brand_slug: 'wusthof',
          category: 'knives',
          price_cents: 16500,
          product_url: 'https://wusthof.com',
          tag_label: 'Bestseller',
          is_featured: true,
          status: 'active',
        },
        {
          imported_by: profile.id,
          title: 'Diaspora Co. Pragati Turmeric',
          description: 'Single-origin turmeric from Erode, India.',
          brand: 'Diaspora Co.',
          brand_slug: 'diaspora-co',
          category: 'pantry',
          price_cents: 1400,
          product_url: 'https://diasporaco.com',
          is_featured: false,
          status: 'active',
        },
      ])
      if (error) return NextResponse.json({ error: error.message }, { status: 500 })
      return NextResponse.json({ ok: true, message: '4 partner listings added' })
    }

    case 'recipes': {
      const { error } = await supabase.from('recipes').insert([
        {
          chef_id: chef.id,
          title: 'Classic Cacio e Pepe',
          cuisine: 'Italian',
          prep_time_mins: 5,
          cook_time_mins: 20,
          servings: 2,
          ingredients: [
            { qty: '200', unit: 'g', name: 'spaghetti or tonnarelli' },
            { qty: '2', unit: 'tsp', name: 'black pepper, freshly cracked' },
            { qty: '80', unit: 'g', name: 'Pecorino Romano, finely grated' },
            { qty: '40', unit: 'g', name: 'Parmesan, finely grated' },
          ],
          steps: [
            { step_number: 1, instruction: 'Cook pasta in well-salted water until 2 minutes before al dente.' },
            { step_number: 2, instruction: 'Toast pepper in a dry pan over medium heat until fragrant, about 1 minute.' },
            { step_number: 3, instruction: 'Add a ladle of pasta water to the pepper pan and reduce by half.' },
            { step_number: 4, instruction: 'Drain pasta, reserving 1 cup of pasta water. Add pasta to pepper pan.' },
            { step_number: 5, instruction: 'Remove from heat. Add cheese gradually, tossing and adding pasta water as needed until creamy.' },
          ],
          tags: ['Quick', 'Vegetarian', 'Beginner'],
          access: 'free',
          published_at: new Date().toISOString(),
        },
        {
          chef_id: chef.id,
          title: 'Thai Green Curry',
          cuisine: 'Thai',
          prep_time_mins: 15,
          cook_time_mins: 25,
          servings: 4,
          ingredients: [
            { qty: '400', unit: 'ml', name: 'coconut milk' },
            { qty: '2', unit: 'tbsp', name: 'green curry paste' },
            { qty: '500', unit: 'g', name: 'chicken thighs, sliced' },
            { qty: '1', unit: '', name: 'zucchini, sliced' },
            { qty: '1', unit: 'tbsp', name: 'fish sauce' },
            { qty: '1', unit: 'tsp', name: 'palm sugar' },
          ],
          steps: [
            { step_number: 1, instruction: 'Heat half the coconut milk in a wok until it splits, about 3 minutes.' },
            { step_number: 2, instruction: 'Fry curry paste in the coconut milk for 2 minutes.' },
            { step_number: 3, instruction: 'Add chicken and cook until sealed, about 4 minutes.' },
            { step_number: 4, instruction: 'Add remaining coconut milk, zucchini, fish sauce, and sugar.' },
            { step_number: 5, instruction: 'Simmer 15 minutes. Serve with jasmine rice.' },
          ],
          tags: ['Meal prep'],
          access: 'subscribers',
          published_at: new Date().toISOString(),
        },
      ])
      if (error) return NextResponse.json({ error: error.message }, { status: 500 })
      return NextResponse.json({ ok: true, message: '2 recipes added' })
    }

    default:
      return NextResponse.json({ error: `Unknown seed type: ${type}` }, { status: 400 })
  }
}
