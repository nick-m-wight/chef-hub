export const CUISINES = [
  "Italian",
  "French",
  "Japanese",
  "Chinese",
  "Mexican",
  "Thai",
  "Indian",
  "American",
  "Mediterranean",
  "Korean",
  "Spanish",
  "Vietnamese",
  "Greek",
  "Middle Eastern",
  "Brazilian",
  "Peruvian",
  "Caribbean",
  "African",
  "Fusion",
] as const;

export type Cuisine = (typeof CUISINES)[number];
