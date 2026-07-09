// Curated Indian food nutrition dataset — DETERMINISTIC, no AI estimation.
//
// Values are approximate per-serving figures compiled from standard public
// nutrition references (IFCT-style ballparks). They are EDUCATIONAL ESTIMATES
// for personal logging only — never dietary or medical advice. The UI must
// always show NUTRITION_DISCLAIMER next to any number from this file.
//
// Design decision (founder request 2026-07-10): meal logging should feel
// instant — type 2-3 letters, pick the dish, done. A local dataset gives a
// zero-latency dropdown and zero hallucination risk. A licensed/verified
// nutrition API can replace this file later without touching the UI.

export const NUTRITION_DISCLAIMER =
  "Approximate estimate from a standard food database — actual values vary by recipe and portion. For personal tracking only, not dietary or medical advice.";

export type FoodItem = {
  id: string;
  name: string;
  aliases?: string[];
  serving: string; // human-readable standard serving
  kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
};

export const INDIAN_FOODS: FoodItem[] = [
  // ── Breads & grains ──
  { id: "roti", name: "Roti / Chapati", aliases: ["chapati", "phulka"], serving: "1 medium", kcal: 100, protein_g: 3, carbs_g: 18, fat_g: 2 },
  { id: "roti-ghee", name: "Roti with ghee", aliases: ["ghee roti"], serving: "1 medium", kcal: 145, protein_g: 3, carbs_g: 18, fat_g: 6.5 },
  { id: "paratha", name: "Paratha (plain)", serving: "1 medium", kcal: 210, protein_g: 4, carbs_g: 27, fat_g: 9 },
  { id: "aloo-paratha", name: "Aloo paratha", serving: "1 medium", kcal: 290, protein_g: 6, carbs_g: 40, fat_g: 11 },
  { id: "puri", name: "Puri", aliases: ["poori"], serving: "2 pieces", kcal: 230, protein_g: 3, carbs_g: 26, fat_g: 12 },
  { id: "rice", name: "Rice (steamed)", aliases: ["chawal", "white rice"], serving: "1 cup cooked", kcal: 200, protein_g: 4, carbs_g: 45, fat_g: 0.5 },
  { id: "jeera-rice", name: "Jeera rice", serving: "1 cup", kcal: 250, protein_g: 4, carbs_g: 45, fat_g: 6 },
  { id: "biryani-chicken", name: "Chicken biryani", serving: "1 plate", kcal: 550, protein_g: 25, carbs_g: 65, fat_g: 20 },
  { id: "biryani-veg", name: "Veg biryani", serving: "1 plate", kcal: 450, protein_g: 10, carbs_g: 70, fat_g: 14 },
  { id: "khichdi", name: "Khichdi", serving: "1 plate", kcal: 280, protein_g: 9, carbs_g: 45, fat_g: 7 },
  { id: "curd-rice", name: "Curd rice", aliases: ["dahi chawal"], serving: "1 plate", kcal: 260, protein_g: 7, carbs_g: 42, fat_g: 7 },
  { id: "bread-white", name: "Bread (white)", serving: "2 slices", kcal: 140, protein_g: 4, carbs_g: 26, fat_g: 2 },
  { id: "bread-brown", name: "Bread (brown/wheat)", serving: "2 slices", kcal: 140, protein_g: 6, carbs_g: 24, fat_g: 2 },

  // ── Dal & legumes ──
  { id: "dal-tadka", name: "Dal tadka", aliases: ["dal fry", "yellow dal"], serving: "1 katori", kcal: 150, protein_g: 7, carbs_g: 18, fat_g: 5 },
  { id: "dal-makhani", name: "Dal makhani", serving: "1 katori", kcal: 230, protein_g: 8, carbs_g: 20, fat_g: 12 },
  { id: "rajma", name: "Rajma", aliases: ["kidney beans"], serving: "1 katori", kcal: 180, protein_g: 9, carbs_g: 25, fat_g: 4 },
  { id: "chole", name: "Chole / Chana masala", aliases: ["chana", "chickpea"], serving: "1 katori", kcal: 210, protein_g: 10, carbs_g: 28, fat_g: 6 },
  { id: "sambar", name: "Sambar", serving: "1 katori", kcal: 130, protein_g: 6, carbs_g: 18, fat_g: 4 },
  { id: "sprouts", name: "Sprouts", aliases: ["moong sprouts"], serving: "1 katori", kcal: 120, protein_g: 8, carbs_g: 18, fat_g: 1 },
  { id: "soya-chunks", name: "Soya chunks (cooked)", aliases: ["soybean", "nutrela"], serving: "1 katori", kcal: 180, protein_g: 24, carbs_g: 12, fat_g: 3 },

  // ── Paneer, egg, meat & fish ──
  { id: "paneer-butter-masala", name: "Paneer butter masala", serving: "1 katori", kcal: 320, protein_g: 12, carbs_g: 12, fat_g: 25 },
  { id: "palak-paneer", name: "Palak paneer", serving: "1 katori", kcal: 240, protein_g: 12, carbs_g: 9, fat_g: 17 },
  { id: "paneer-raw", name: "Paneer (raw)", serving: "100 g", kcal: 265, protein_g: 18, carbs_g: 3, fat_g: 21 },
  { id: "paneer-tikka", name: "Paneer tikka", serving: "6 pieces", kcal: 280, protein_g: 18, carbs_g: 8, fat_g: 20 },
  { id: "tofu", name: "Tofu", serving: "100 g", kcal: 76, protein_g: 8, carbs_g: 2, fat_g: 4.5 },
  { id: "egg-boiled", name: "Egg (boiled)", aliases: ["anda"], serving: "1 egg", kcal: 78, protein_g: 6, carbs_g: 1, fat_g: 5 },
  { id: "omelette", name: "Omelette", serving: "2 eggs", kcal: 180, protein_g: 12, carbs_g: 2, fat_g: 14 },
  { id: "egg-curry", name: "Egg curry", serving: "2 eggs + gravy", kcal: 250, protein_g: 14, carbs_g: 6, fat_g: 18 },
  { id: "chicken-curry", name: "Chicken curry", serving: "1 katori", kcal: 240, protein_g: 20, carbs_g: 6, fat_g: 15 },
  { id: "chicken-grilled", name: "Chicken (grilled)", serving: "100 g", kcal: 165, protein_g: 31, carbs_g: 0, fat_g: 4 },
  { id: "chicken-tandoori", name: "Tandoori chicken", serving: "2 pieces", kcal: 260, protein_g: 30, carbs_g: 5, fat_g: 13 },
  { id: "mutton-curry", name: "Mutton curry", serving: "1 katori", kcal: 320, protein_g: 22, carbs_g: 5, fat_g: 24 },
  { id: "fish-curry", name: "Fish curry", aliases: ["machli"], serving: "1 katori", kcal: 200, protein_g: 20, carbs_g: 5, fat_g: 11 },
  { id: "prawn-curry", name: "Prawn curry", aliases: ["jhinga"], serving: "1 katori", kcal: 220, protein_g: 20, carbs_g: 6, fat_g: 13 },

  // ── South Indian & breakfast ──
  { id: "idli", name: "Idli", serving: "2 pieces", kcal: 120, protein_g: 4, carbs_g: 24, fat_g: 0.5 },
  { id: "dosa", name: "Dosa (plain)", serving: "1 medium", kcal: 170, protein_g: 4, carbs_g: 28, fat_g: 5 },
  { id: "masala-dosa", name: "Masala dosa", serving: "1 medium", kcal: 260, protein_g: 5, carbs_g: 38, fat_g: 9 },
  { id: "upma", name: "Upma", serving: "1 plate", kcal: 250, protein_g: 6, carbs_g: 40, fat_g: 8 },
  { id: "poha", name: "Poha", serving: "1 plate", kcal: 270, protein_g: 5, carbs_g: 45, fat_g: 8 },
  { id: "dhokla", name: "Dhokla", serving: "2 pieces", kcal: 160, protein_g: 5, carbs_g: 25, fat_g: 4 },
  { id: "oats", name: "Oats with milk", serving: "1 bowl", kcal: 220, protein_g: 8, carbs_g: 35, fat_g: 6 },
  { id: "cornflakes", name: "Cornflakes with milk", serving: "1 bowl", kcal: 200, protein_g: 6, carbs_g: 38, fat_g: 4 },
  { id: "muesli", name: "Muesli with milk", serving: "1 bowl", kcal: 250, protein_g: 8, carbs_g: 40, fat_g: 6 },
  { id: "sandwich-veg", name: "Veg sandwich", serving: "1 sandwich", kcal: 250, protein_g: 8, carbs_g: 35, fat_g: 9 },

  // ── Sabzi & sides ──
  { id: "sabzi-mixed", name: "Mixed veg sabzi", aliases: ["sabji"], serving: "1 katori", kcal: 120, protein_g: 3, carbs_g: 12, fat_g: 7 },
  { id: "bhindi", name: "Bhindi sabzi", aliases: ["okra", "ladyfinger"], serving: "1 katori", kcal: 110, protein_g: 2, carbs_g: 8, fat_g: 8 },
  { id: "aloo-gobi", name: "Aloo gobi", serving: "1 katori", kcal: 140, protein_g: 3, carbs_g: 18, fat_g: 7 },
  { id: "salad", name: "Salad (fresh)", serving: "1 plate", kcal: 50, protein_g: 2, carbs_g: 10, fat_g: 0.5 },
  { id: "curd", name: "Curd / Dahi", aliases: ["yogurt"], serving: "1 katori", kcal: 90, protein_g: 5, carbs_g: 6, fat_g: 5 },

  // ── Street food & snacks ──
  { id: "samosa", name: "Samosa", serving: "1 piece", kcal: 260, protein_g: 4, carbs_g: 28, fat_g: 15 },
  { id: "pakora", name: "Pakora", aliases: ["bhajiya", "bhaji"], serving: "5-6 pieces", kcal: 250, protein_g: 5, carbs_g: 22, fat_g: 16 },
  { id: "vada-pav", name: "Vada pav", serving: "1 piece", kcal: 300, protein_g: 6, carbs_g: 40, fat_g: 13 },
  { id: "pav-bhaji", name: "Pav bhaji", serving: "1 plate", kcal: 400, protein_g: 9, carbs_g: 55, fat_g: 16 },
  { id: "chole-bhature", name: "Chole bhature", serving: "1 plate", kcal: 550, protein_g: 14, carbs_g: 65, fat_g: 26 },
  { id: "momos", name: "Momos (steamed)", serving: "6 pieces", kcal: 250, protein_g: 10, carbs_g: 35, fat_g: 8 },
  { id: "roll-frankie", name: "Roll / Frankie", aliases: ["kathi roll"], serving: "1 roll", kcal: 350, protein_g: 12, carbs_g: 45, fat_g: 13 },
  { id: "maggi", name: "Maggi noodles", aliases: ["instant noodles"], serving: "1 pack cooked", kcal: 350, protein_g: 8, carbs_g: 48, fat_g: 14 },
  { id: "pasta", name: "Pasta", serving: "1 plate", kcal: 400, protein_g: 12, carbs_g: 60, fat_g: 12 },
  { id: "pizza-slice", name: "Pizza", serving: "1 slice", kcal: 280, protein_g: 12, carbs_g: 34, fat_g: 11 },
  { id: "burger-veg", name: "Veg burger", serving: "1 burger", kcal: 350, protein_g: 9, carbs_g: 45, fat_g: 15 },
  { id: "fries", name: "French fries", serving: "medium", kcal: 340, protein_g: 4, carbs_g: 44, fat_g: 16 },
  { id: "chips", name: "Chips (packet)", aliases: ["wafers"], serving: "1 small pack", kcal: 160, protein_g: 2, carbs_g: 15, fat_g: 10 },
  { id: "namkeen", name: "Namkeen / Mixture", serving: "30 g", kcal: 160, protein_g: 3, carbs_g: 15, fat_g: 10 },
  { id: "biscuits", name: "Biscuits", serving: "2 pieces", kcal: 90, protein_g: 1, carbs_g: 13, fat_g: 4 },
  { id: "peanuts", name: "Peanuts (roasted)", aliases: ["moongfali"], serving: "30 g", kcal: 170, protein_g: 8, carbs_g: 5, fat_g: 14 },
  { id: "dry-fruits", name: "Dry fruits mix", aliases: ["nuts"], serving: "30 g", kcal: 160, protein_g: 5, carbs_g: 12, fat_g: 12 },

  // ── Fruits ──
  { id: "apple", name: "Apple", aliases: ["seb"], serving: "1 medium", kcal: 95, protein_g: 0.5, carbs_g: 25, fat_g: 0.3 },
  { id: "banana", name: "Banana", aliases: ["kela"], serving: "1 medium", kcal: 105, protein_g: 1.3, carbs_g: 27, fat_g: 0.4 },
  { id: "mango", name: "Mango", aliases: ["aam"], serving: "1 medium", kcal: 200, protein_g: 2, carbs_g: 50, fat_g: 1 },
  { id: "orange", name: "Orange", aliases: ["santra"], serving: "1 medium", kcal: 62, protein_g: 1, carbs_g: 15, fat_g: 0 },
  { id: "papaya", name: "Papaya", serving: "1 cup", kcal: 55, protein_g: 1, carbs_g: 14, fat_g: 0.2 },
  { id: "grapes", name: "Grapes", aliases: ["angoor"], serving: "1 cup", kcal: 100, protein_g: 1, carbs_g: 27, fat_g: 0 },

  // ── Drinks ──
  { id: "chai", name: "Chai (milk + sugar)", aliases: ["tea"], serving: "1 cup", kcal: 90, protein_g: 2, carbs_g: 12, fat_g: 3.5 },
  { id: "coffee-milk", name: "Coffee with milk", serving: "1 cup", kcal: 90, protein_g: 3, carbs_g: 10, fat_g: 4 },
  { id: "coffee-black", name: "Black coffee", serving: "1 cup", kcal: 5, protein_g: 0, carbs_g: 1, fat_g: 0 },
  { id: "milk-full", name: "Milk (full cream)", aliases: ["doodh"], serving: "1 glass (250 ml)", kcal: 150, protein_g: 8, carbs_g: 12, fat_g: 8 },
  { id: "milk-toned", name: "Milk (toned)", serving: "1 glass (250 ml)", kcal: 120, protein_g: 8, carbs_g: 12, fat_g: 4 },
  { id: "buttermilk", name: "Buttermilk / Chaas", serving: "1 glass", kcal: 40, protein_g: 2, carbs_g: 4, fat_g: 1.5 },
  { id: "lassi", name: "Lassi (sweet)", serving: "1 glass", kcal: 220, protein_g: 6, carbs_g: 30, fat_g: 8 },
  { id: "cold-drink", name: "Cold drink / Soda", aliases: ["soft drink", "cola"], serving: "1 can (330 ml)", kcal: 140, protein_g: 0, carbs_g: 39, fat_g: 0 },
  { id: "juice-fresh", name: "Fresh fruit juice", serving: "1 glass", kcal: 110, protein_g: 1, carbs_g: 26, fat_g: 0 },
  { id: "coconut-water", name: "Coconut water", aliases: ["nariyal pani"], serving: "1 glass", kcal: 45, protein_g: 2, carbs_g: 9, fat_g: 0.5 },
  { id: "nimbu-pani", name: "Nimbu pani (sweet)", aliases: ["lemonade", "shikanji"], serving: "1 glass", kcal: 60, protein_g: 0, carbs_g: 15, fat_g: 0 },
  { id: "sugarcane-juice", name: "Sugarcane juice", aliases: ["ganne ka ras"], serving: "1 glass", kcal: 180, protein_g: 0, carbs_g: 45, fat_g: 0 },

  // ── Sweets ──
  { id: "gulab-jamun", name: "Gulab jamun", serving: "1 piece", kcal: 150, protein_g: 2, carbs_g: 22, fat_g: 6 },
  { id: "jalebi", name: "Jalebi", serving: "100 g", kcal: 350, protein_g: 3, carbs_g: 55, fat_g: 13 },
  { id: "kheer", name: "Kheer", serving: "1 katori", kcal: 220, protein_g: 6, carbs_g: 32, fat_g: 8 },
  { id: "halwa", name: "Sooji halwa", serving: "1 katori", kcal: 300, protein_g: 4, carbs_g: 40, fat_g: 14 },
  { id: "rasgulla", name: "Rasgulla", serving: "1 piece", kcal: 106, protein_g: 2, carbs_g: 22, fat_g: 1 },
  { id: "ladoo", name: "Besan ladoo", serving: "1 piece", kcal: 180, protein_g: 3, carbs_g: 20, fat_g: 10 },
  { id: "barfi", name: "Barfi", serving: "1 piece", kcal: 150, protein_g: 3, carbs_g: 18, fat_g: 7 },
  { id: "ice-cream", name: "Ice cream", serving: "1 scoop", kcal: 140, protein_g: 2, carbs_g: 17, fat_g: 7 },
  { id: "chocolate", name: "Chocolate", serving: "1 bar (40 g)", kcal: 220, protein_g: 3, carbs_g: 25, fat_g: 12 },

  // ── Add-ons ──
  { id: "ghee", name: "Ghee", serving: "1 tsp", kcal: 45, protein_g: 0, carbs_g: 0, fat_g: 5 },
  { id: "butter", name: "Butter", aliases: ["makkhan"], serving: "1 tsp", kcal: 35, protein_g: 0, carbs_g: 0, fat_g: 4 },
];

/** Search-as-you-type over names and aliases. Word-prefix matches rank first. */
export function searchFoods(query: string, limit = 8): FoodItem[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const scored = INDIAN_FOODS.map((f) => {
    const names = [f.name.toLowerCase(), ...(f.aliases ?? []).map((a) => a.toLowerCase())];
    let score = 0;
    for (const n of names) {
      if (n.startsWith(q)) score = Math.max(score, 3);
      else if (n.split(/[\s/]+/).some((w) => w.startsWith(q))) score = Math.max(score, 2);
      else if (n.includes(q)) score = Math.max(score, 1);
    }
    return { f, score };
  })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || a.f.name.localeCompare(b.f.name));
  return scored.slice(0, limit).map((s) => s.f);
}

export type MealItemEntry = { food: FoodItem; qty: number };

export function mealTotals(items: MealItemEntry[]) {
  return items.reduce(
    (acc, { food, qty }) => ({
      kcal: acc.kcal + food.kcal * qty,
      protein_g: acc.protein_g + food.protein_g * qty,
      carbs_g: acc.carbs_g + food.carbs_g * qty,
      fat_g: acc.fat_g + food.fat_g * qty,
    }),
    { kcal: 0, protein_g: 0, carbs_g: 0, fat_g: 0 }
  );
}

// ── Round-trip text format ────────────────────────────────────────────────
// Meals persist inside the existing lifestyle_logs.diet_notes text column
// (NO schema change — same pattern as the other lifestyle extras). The string
// is human-readable, flows into the doctor summary as-is, and is parseable
// so the daily goal rings can add the numbers back up.
//   meal(lunch @ 13:15): Roti 2x + Dal tadka 1x · ~350 kcal · P 13g · C 54g · F 9g [photo:PATH]

const MEAL_RE =
  /^meal\((\w+) @ (\d{2}:\d{2})\): (.+?) · ~(\d+) kcal · P (\d+)g · C (\d+)g · F (\d+)g(?: \[photo:([^\]]+)\])?$/;

export type ParsedMeal = {
  mealType: string;
  time: string;
  items: string;
  kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  photoPath: string | null;
};

export function formatMealNote(
  mealType: string,
  time: string,
  items: MealItemEntry[],
  photoPath?: string | null
): string {
  const t = mealTotals(items);
  const list = items.map(({ food, qty }) => `${food.name} ${qty}x`).join(" + ");
  const photo = photoPath ? ` [photo:${photoPath}]` : "";
  return `meal(${mealType} @ ${time}): ${list} · ~${Math.round(t.kcal)} kcal · P ${Math.round(
    t.protein_g
  )}g · C ${Math.round(t.carbs_g)}g · F ${Math.round(t.fat_g)}g${photo}`;
}

export function parseMealNote(note: string | null): ParsedMeal | null {
  if (!note) return null;
  const m = note.match(MEAL_RE);
  if (!m) return null;
  return {
    mealType: m[1],
    time: m[2],
    items: m[3],
    kcal: +m[4],
    protein_g: +m[5],
    carbs_g: +m[6],
    fat_g: +m[7],
    photoPath: m[8] ?? null,
  };
}
