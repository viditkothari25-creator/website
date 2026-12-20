import { ASSET_IMAGES, INITIAL_SEED_STATE, PRELOADED_DEMO_RECIPE } from '../data/seedData';
import {
  BakeryProduct,
  GeneratorInput,
  MilletPlatformState,
  MilletVariety,
  Recipe,
  RecipeIngredient,
  SentimentPolarity,
} from '../types/domain';

const STORAGE_KEY = 'millet_ai_platform_state_v1';

/**
 * Planned FastAPI backend route mapping for future migration.
 * Currently backed by localStorage demonstration persistence.
 */
export const PLANNED_API_ENDPOINTS = [
  { method: 'GET', path: '/api/v1/recipes', module: 'Recipes' },
  { method: 'POST', path: '/api/v1/formulations/generate', module: 'Recipe Generator (Future ML)' },
  { method: 'GET', path: '/api/v1/millets', module: 'Millet Database' },
  { method: 'GET', path: '/api/v1/ingredients', module: 'Ingredient Database' },
  { method: 'POST', path: '/api/v1/sentiment/reviews', module: 'Consumer Sentiment' },
  { method: 'POST', path: '/api/v1/validation/sensory', module: 'Sensory Evaluation (1-9)' },
  { method: 'POST', path: '/api/v1/validation/lab-results', module: 'Laboratory Assays' },
  { method: 'POST', path: '/api/research-chat', module: 'AI Chat (Gemini)' },
];

export function loadPlatformState(): MilletPlatformState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(INITIAL_SEED_STATE);
    const parsed = JSON.parse(raw) as MilletPlatformState;
    if (!parsed || !Array.isArray(parsed.recipes) || parsed.recipes.length === 0) {
      return structuredClone(INITIAL_SEED_STATE);
    }
    return parsed;
  } catch {
    return structuredClone(INITIAL_SEED_STATE);
  }
}

export function savePlatformState(state: MilletPlatformState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully in demo mode
  }
}

export function resetPlatformState(): MilletPlatformState {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return structuredClone(INITIAL_SEED_STATE);
}

const PRODUCT_PREFIX: Record<BakeryProduct, string> = {
  Muffins: 'MUF',
  'Bread Loaf': 'BRD',
  Cookies: 'COK',
  Crackers: 'CRK',
  Flatbread: 'FLT',
  Scones: 'SCN',
};

const PRODUCT_BASE_RATIOS: Record<
  BakeryProduct,
  { fatRatio: number; sugarRatio: number; hydrationRatio: number; eggRatio: number; leavenRatio: number; saltRatio: number }
> = {
  Muffins: { fatRatio: 0.24, sugarRatio: 0.26, hydrationRatio: 0.9, eggRatio: 0.4, leavenRatio: 0.046, saltRatio: 0.012 },
  'Bread Loaf': { fatRatio: 0.05, sugarRatio: 0.02, hydrationRatio: 0.74, eggRatio: 0.0, leavenRatio: 0.014, saltRatio: 0.018 },
  Cookies: { fatRatio: 0.28, sugarRatio: 0.42, hydrationRatio: 0.22, eggRatio: 0.2, leavenRatio: 0.025, saltRatio: 0.012 },
  Crackers: { fatRatio: 0.16, sugarRatio: 0.0, hydrationRatio: 0.4, eggRatio: 0.0, leavenRatio: 0.0, saltRatio: 0.017 },
  Flatbread: { fatRatio: 0.07, sugarRatio: 0.0, hydrationRatio: 0.7, eggRatio: 0.0, leavenRatio: 0.0, saltRatio: 0.014 },
  Scones: { fatRatio: 0.26, sugarRatio: 0.18, hydrationRatio: 0.56, eggRatio: 0.2, leavenRatio: 0.045, saltRatio: 0.012 },
};

/**
 * Deterministic rule-based formulation generator (Demonstration logic only — NOT a trained ML/GAN/VAE model).
 * Produces realistic sample weights and illustrative nutritional estimates.
 */
export function generateSampleFormulation(
  input: GeneratorInput,
  millets: MilletVariety[],
  sequenceNumber: number
): Recipe {
  const millet = millets.find((m) => m.id === input.milletVarietyId) ?? millets[0];

  // Exact match to user's preloaded demonstration specification
  if (
    input.productType === 'Muffins' &&
    millet.id === 'millet-pearl' &&
    input.incorporationPct === 65 &&
    input.totalFlourGrams === 250 &&
    input.servings === 10 &&
    input.objective === 'High protein' &&
    !input.customName
  ) {
    const idNum = String(sequenceNumber).padStart(3, '0');
    return {
      ...structuredClone(PRELOADED_DEMO_RECIPE),
      id: `MLT-MUF-${idNum}`,
      preferences: [...input.preferences],
      sourceType: 'Generated Demo',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  const milletFlourGrams = Number(((input.totalFlourGrams * input.incorporationPct) / 100).toFixed(1));
  const secondaryFlourGrams = Number((input.totalFlourGrams - milletFlourGrams).toFixed(1));
  const useWholeWheat = input.preferences.includes('Whole wheat blend') || input.incorporationPct < 100;
  const secondaryFlourName = useWholeWheat ? 'Whole wheat flour' : 'Whole oat flour';
  const dairyFree = input.preferences.includes('Dairy-free option');
  const eggless = input.preferences.includes('Eggless compatible');
  const noRefinedSugar = input.preferences.includes('No refined sugar');
  const highOmegaSeeds = input.preferences.includes('High omega seeds');

  const ratios = PRODUCT_BASE_RATIOS[input.productType];
  const scale = input.totalFlourGrams;

  const ingredients: RecipeIngredient[] = [
    {
      ingredientName: `${millet.name} flour (stone-ground)`,
      quantityGrams: milletFlourGrams,
      role: `Primary millet flour (${input.incorporationPct}% of flour blend)`,
      isFlourBlend: true,
    },
  ];

  if (secondaryFlourGrams > 0) {
    ingredients.push({
      ingredientName: secondaryFlourName,
      quantityGrams: secondaryFlourGrams,
      role: `Secondary flour (${100 - input.incorporationPct}% of flour blend)`,
      isFlourBlend: true,
    });
  }

  let extraProteinGrams = 0;
  let extraFatGrams = 0;
  let extraCarbGrams = 0;
  let extraFibreGrams = 0;

  // Objective-based protein / fibre enrichment (rule-based demo calculation)
  if (input.objective === 'High protein') {
    const yogurtG = Math.round(scale * (input.productType === 'Muffins' ? 0.64 : 0.35));
    const isolateG = Math.round(scale * 0.16);
    if (!dairyFree) {
      ingredients.push({
        ingredientName: 'Greek yogurt (unsweetened, strained)',
        quantityGrams: yogurtG,
        role: 'Moisture & dairy protein enrichment',
      });
      extraProteinGrams += yogurtG * 0.09;
      extraFatGrams += yogurtG * 0.05;
      extraCarbGrams += yogurtG * 0.036;
    } else {
      ingredients.push({
        ingredientName: 'Silken soy yogurt (unsweetened)',
        quantityGrams: yogurtG,
        role: 'Dairy-free moisture & plant protein',
      });
      extraProteinGrams += yogurtG * 0.05;
      extraFatGrams += yogurtG * 0.025;
      extraCarbGrams += yogurtG * 0.03;
    }
    ingredients.push({
      ingredientName: dairyFree ? 'Pea protein isolate (unflavored)' : 'Unflavored whey/plant protein isolate',
      quantityGrams: isolateG,
      role: 'Targeted high-protein adjustment',
    });
    extraProteinGrams += isolateG * 0.84;
    extraCarbGrams += isolateG * 0.04;
    extraFatGrams += isolateG * 0.02;
  } else if (input.objective === 'High fibre') {
    const flaxG = Math.round(scale * 0.12);
    ingredients.push({
      ingredientName: 'Golden flaxseed meal',
      quantityGrams: flaxG,
      role: 'Soluble & insoluble fibre enrichment',
    });
    extraProteinGrams += flaxG * 0.183;
    extraFatGrams += flaxG * 0.422;
    extraCarbGrams += flaxG * 0.289;
    extraFibreGrams += flaxG * 0.273;
  }

  // Eggs / Eggless binder
  if (ratios.eggRatio > 0) {
    const eggG = Math.round(scale * ratios.eggRatio);
    if (eggless) {
      const chiaGelG = Math.round(eggG * 0.25);
      ingredients.push({
        ingredientName: 'Ground chia/flax meal (hydrated 1:3)',
        quantityGrams: chiaGelG,
        role: 'Eggless structural binder',
      });
      extraProteinGrams += chiaGelG * 0.17;
      extraFatGrams += chiaGelG * 0.31;
      extraCarbGrams += chiaGelG * 0.38;
      extraFibreGrams += chiaGelG * 0.32;
    } else {
      ingredients.push({
        ingredientName: 'Whole eggs (room temperature)',
        quantityGrams: eggG,
        role: 'Structure, aeration & binding',
      });
      extraProteinGrams += eggG * 0.126;
      extraFatGrams += eggG * 0.095;
    }
  }

  // Fats
  const fatModifier = input.objective === 'Lower calorie' ? 0.6 : 1.0;
  const oilG = Math.round(scale * ratios.fatRatio * fatModifier);
  if (oilG > 0) {
    const oilName =
      input.productType === 'Crackers' || input.productType === 'Bread Loaf'
        ? 'Extra-virgin olive oil'
        : 'Cold-pressed sunflower oil';
    ingredients.push({
      ingredientName: oilName,
      quantityGrams: oilG,
      role: 'Crumb tenderness & lipid balance',
    });
    extraFatGrams += oilG;
  }

  // Sweetener
  const sugarModifier =
    input.objective === 'Lower calorie' || input.objective === 'Lower glycemic' ? 0.65 : 1.0;
  const sweetG = Math.round(scale * ratios.sugarRatio * sugarModifier);
  if (sweetG > 0) {
    ingredients.push({
      ingredientName: noRefinedSugar ? 'Raw honey / date syrup' : 'Unrefined cane sugar',
      quantityGrams: sweetG,
      role: 'Sweetness, browning & humectant',
    });
    extraCarbGrams += sweetG * (noRefinedSugar ? 0.8 : 0.99);
  }

  // Seeds inclusion
  if (highOmegaSeeds) {
    const seedG = Math.round(scale * 0.12);
    ingredients.push({
      ingredientName: 'Roasted sesame & chia mix',
      quantityGrams: seedG,
      role: 'Omega lipid & surface texture inclusion',
    });
    extraProteinGrams += seedG * 0.172;
    extraFatGrams += seedG * 0.41;
    extraCarbGrams += seedG * 0.31;
    extraFibreGrams += seedG * 0.195;
  }

  // Leavening & salt
  if (ratios.leavenRatio > 0) {
    const leavenName =
      input.productType === 'Bread Loaf' ? 'Active starter / dry yeast' : 'Baking powder (aluminum-free)';
    ingredients.push({
      ingredientName: leavenName,
      quantityGrams: Number((scale * ratios.leavenRatio).toFixed(1)),
      role: 'Leavening & cell expansion',
    });
  }

  const saltG = Number((scale * ratios.saltRatio).toFixed(1));
  ingredients.push({
    ingredientName: 'Fine sea salt',
    quantityGrams: saltG,
    role: 'Flavor enhancement & dough control',
  });

  // Water hydration adjustment based on millet water absorption
  const hydrationBonus = (millet.waterAbsorptionPct - 65) * 0.004 * input.incorporationPct * 0.01;
  const baseWater = Math.round(
    scale *
      Math.max(0.2, ratios.hydrationRatio - (input.objective === 'High protein' ? 0.58 : 0.0) + hydrationBonus)
  );
  ingredients.push({
    ingredientName: 'Warm water (or unsweetened plant milk)',
    quantityGrams: baseWater,
    role: `Hydration tuned to ${millet.name.toLowerCase()} absorption (${millet.waterAbsorptionPct}%)`,
  });

  // Compute illustrative total nutrition from flour + added ingredients
  const milletFactor = milletFlourGrams / 100;
  const secFactor = secondaryFlourGrams / 100;
  const secNutrition = useWholeWheat
    ? { protein: 13.2, carbs: 72, fat: 2.5, fibre: 10.7 }
    : { protein: 14.7, carbs: 65.7, fat: 9.1, fibre: 6.5 };

  const totalProtein =
    millet.nutritionPer100g.protein * milletFactor + secNutrition.protein * secFactor + extraProteinGrams;
  const totalCarbs =
    millet.nutritionPer100g.carbohydrates * milletFactor + secNutrition.carbs * secFactor + extraCarbGrams;
  const totalFat =
    millet.nutritionPer100g.fat * milletFactor + secNutrition.fat * secFactor + extraFatGrams;
  const totalFibre =
    Math.max(
      1.8 * input.servings,
      (millet.nutritionPer100g.fibre * milletFactor + secNutrition.fibre * secFactor + extraFibreGrams) * 0.55
    );

  const serv = Math.max(1, input.servings);
  const pServ = Number((totalProtein / serv).toFixed(1));
  const cServ = Number((totalCarbs / serv).toFixed(1));
  const fServ = Number((totalFat / serv).toFixed(1));
  const fibServ = Number((totalFibre / serv).toFixed(1));
  const kcalServ = Math.round(pServ * 4 + cServ * 4 + fServ * 9);

  // Cost estimate (illustrative)
  const costEst = Number((((milletFlourGrams * 0.003 + secondaryFlourGrams * 0.0015 + oilG * 0.0045 + sweetG * 0.008) / serv) + 0.14).toFixed(2));

  const codePrefix = PRODUCT_PREFIX[input.productType] ?? 'FRM';
  const id = `MLT-${codePrefix}-${String(sequenceNumber).padStart(3, '0')}`;
  const defaultTitle = `${input.objective} ${millet.name} ${input.productType}`;

  const instructions = [
    `Condition dry blend: sift ${milletFlourGrams} g ${millet.name.toLowerCase()} flour${
      secondaryFlourGrams > 0 ? ` with ${secondaryFlourGrams} g ${secondaryFlourName.toLowerCase()}` : ''
    }, leavening agents, and ${saltG} g sea salt.`,
    `Emulsify wet ingredients (binders, oil, sweetener, and warm hydration liquid) in a separate mixing bowl until homogenous.`,
    `Combine dry and wet phases carefully to prevent over-working; rest dough/batter ${
      input.productType === 'Bread Loaf' ? '30 minutes autolyse before fermentation' : '15 minutes to fully hydrate millet bran'
    }.`,
    `Portion evenly into ${serv} ${input.productType.toLowerCase()} units and ${
      input.productType === 'Flatbread'
        ? 'cook on a dry cast-iron griddle at medium-high heat for 45 seconds per side.'
        : input.productType === 'Crackers'
        ? 'roll to 2 mm thickness and bake at 170°C for 18–20 minutes until dry and crisp.'
        : input.productType === 'Bread Loaf'
        ? 'proof until nearly doubled and bake at 220°C with steam for 35 minutes.'
        : 'bake at 180°C for 18–22 minutes (12–14 min for cookies) until golden and springy.'
    }`,
    `Cool completely on a wire rack before conducting sensory hedonic scoring (1–9 scale) or moisture logging.`,
  ];

  const imageUrl =
    input.productType === 'Muffins'
      ? ASSET_IMAGES.muffinsDemo
      : millet.imageUrl;

  return {
    id,
    name: input.customName?.trim() || defaultTitle,
    productType: input.productType,
    milletVarietyId: millet.id,
    milletVarietyName: millet.name,
    incorporationPct: input.incorporationPct,
    totalFlourGrams: input.totalFlourGrams,
    milletFlourGrams,
    secondaryFlourName,
    secondaryFlourGrams,
    objective: input.objective,
    servings: serv,
    preferences: [...input.preferences],
    ingredients,
    instructions,
    nutritionPerServing: {
      calories: kcalServ,
      protein: pServ,
      carbohydrates: cServ,
      fat: fServ,
      fibre: fibServ,
    },
    estimatedCostPerServingUsd: costEst,
    validationStatus: 'Draft Formulation',
    sourceType: 'Generated Demo',
    imageUrl,
    notes:
      'Generated using deterministic rule-based demonstration logic. Nutritional values are illustrative approximations and are not scientifically validated.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Simple transparent lexicon sentiment scorer for consumer review demo submissions.
 * Explicitly NOT a trained NLP/transformer sentiment model.
 */
export function scoreReviewSentimentDemo(text: string, rating: number): {
  polarity: SentimentPolarity;
  score: number;
  attributes: string[];
} {
  const lower = text.toLowerCase();
  const positiveWords = ['tender', 'moist', 'soft', 'love', 'great', 'crisp', 'pleasant', 'balanced', 'rich', 'wonderful', 'good', 'excellent', 'fresh', 'nutty', 'surprisingly'];
  const negativeWords = ['dry', 'heavy', 'dense', 'bitter', 'crumbly', 'hard', 'bland', 'gritty', 'stale', 'disappointed', 'bad', 'sour'];

  let hits = 0;
  positiveWords.forEach((w) => {
    if (lower.includes(w)) hits += 1;
  });
  negativeWords.forEach((w) => {
    if (lower.includes(w)) hits -= 1;
  });

  const ratingBias = (rating - 3) * 0.35;
  const rawScore = Math.max(-0.98, Math.min(0.98, ratingBias + hits * 0.18));
  const polarity: SentimentPolarity =
    rawScore >= 0.25 ? 'Positive' : rawScore <= -0.2 ? 'Negative' : 'Neutral';

  const attributeDictionary: Record<string, string[]> = {
    Texture: ['texture', 'crumb', 'dense', 'heavy', 'crumbly', 'gritty'],
    Flavor: ['flavor', 'taste', 'nutty', 'earthy', 'savory', 'roasted'],
    Moistness: ['moist', 'dry', 'soft', 'tender'],
    Sweetness: ['sweet', 'honey', 'date', 'sugar'],
    Aroma: ['aroma', 'smell', 'fragrant', 'toasted'],
    Aftertaste: ['aftertaste', 'finish', 'bitter'],
    Crunch: ['crunch', 'crisp', 'snap'],
  };

  const attributes = Object.entries(attributeDictionary)
    .filter(([, keys]) => keys.some((k) => lower.includes(k)))
    .map(([attr]) => attr);

  return {
    polarity,
    score: Number(rawScore.toFixed(2)),
    attributes: attributes.length > 0 ? attributes : ['Overall'],
  };
}

export function exportToCsv(filename: string, rows: Array<Record<string, string | number | boolean | null | undefined>>): void {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csvLines = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((h) => {
          const val = row[h] ?? '';
          const escaped = String(val).replace(/"/g, '""');
          return `"${escaped}"`;
        })
        .join(',')
    ),
  ];
  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
