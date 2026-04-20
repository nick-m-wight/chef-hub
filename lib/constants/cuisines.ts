export const CUISINES = [
  // Country cuisines
  "Italian", "French", "Japanese", "Chinese", "Mexican", "Thai", "Indian",
  "American", "Korean", "Spanish", "Vietnamese", "Greek", "Brazilian", "Peruvian",
  "Turkish", "Moroccan", "Lebanese", "Israeli", "Egyptian", "Persian",
  "Pakistani", "Bangladeshi", "Sri Lankan", "Filipino", "Indonesian",
  "Malaysian", "Singaporean", "Taiwanese", "Mongolian", "Burmese", "Cambodian",
  "Laotian", "German", "British", "Portuguese", "Polish", "Russian", "Ukrainian",
  "Swedish", "Norwegian", "Danish", "Dutch", "Belgian", "Austrian", "Swiss",
  "Hungarian", "Czech", "Argentinian", "Colombian", "Chilean", "Venezuelan",
  "Cuban", "Jamaican", "Ethiopian", "Nigerian", "Kenyan", "South African",
  "Tunisian", "Georgian", "Armenian", "Uzbek", "Australian", "Canadian",
  // Legacy regional entries — kept for backward compatibility with existing data
  "Mediterranean", "Middle Eastern", "Caribbean", "African", "Fusion",
] as const;

export type Cuisine = (typeof CUISINES)[number];

export const POPULAR_CUISINES: Cuisine[] = [
  "Italian", "Japanese", "Mexican", "Chinese", "Indian", "French",
  "Thai", "Spanish", "Greek", "Korean", "American", "Vietnamese",
  "Brazilian", "Turkish", "Lebanese", "Moroccan",
];

// ISO 3166-1 alpha-2 codes (lowercase) for flag-icons CSS classes
export const CUISINE_FLAG: Partial<Record<Cuisine, string>> = {
  Italian: "it", French: "fr", Japanese: "jp", Chinese: "cn",
  Mexican: "mx", Thai: "th", Indian: "in", American: "us",
  Korean: "kr", Spanish: "es", Vietnamese: "vn", Greek: "gr",
  Brazilian: "br", Peruvian: "pe", Turkish: "tr", Moroccan: "ma",
  Lebanese: "lb", Israeli: "il", Egyptian: "eg", Persian: "ir",
  Pakistani: "pk", Bangladeshi: "bd", "Sri Lankan": "lk", Filipino: "ph",
  Indonesian: "id", Malaysian: "my", Singaporean: "sg", Taiwanese: "tw",
  Mongolian: "mn", Burmese: "mm", Cambodian: "kh", Laotian: "la",
  German: "de", British: "gb", Portuguese: "pt", Polish: "pl",
  Russian: "ru", Ukrainian: "ua", Swedish: "se", Norwegian: "no",
  Danish: "dk", Dutch: "nl", Belgian: "be", Austrian: "at",
  Swiss: "ch", Hungarian: "hu", Czech: "cz", Argentinian: "ar",
  Colombian: "co", Chilean: "cl", Venezuelan: "ve", Cuban: "cu",
  Jamaican: "jm", Ethiopian: "et", Nigerian: "ng", Kenyan: "ke",
  "South African": "za", Tunisian: "tn", Georgian: "ge", Armenian: "am",
  Uzbek: "uz", Australian: "au", Canadian: "ca",
};

// All searchable country cuisines (excludes legacy regional entries)
export const SEARCHABLE_CUISINES = CUISINES.filter(
  (c) => c in CUISINE_FLAG
) as Cuisine[];
