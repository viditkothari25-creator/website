export type NavigationSection =
  | 'dashboard'
  | 'generator'
  | 'ingredients'
  | 'millets'
  | 'nutrition'
  | 'sentiment'
  | 'comparison'
  | 'validation'
  | 'reports'
  | 'settings';

export type BakeryProduct =
  | 'Muffins'
  | 'Bread Loaf'
  | 'Cookies'
  | 'Crackers'
  | 'Flatbread'
  | 'Scones';

export type NutritionalObjective =
  | 'High protein'
  | 'High fibre'
  | 'Balanced macros'
  | 'Lower glycemic'
  | 'Lower calorie';

export type IngredientPreference =
  | 'No refined sugar'
  | 'Dairy-free option'
  | 'High omega seeds'
  | 'Whole wheat blend'
  | 'Eggless compatible'
  | 'Natural leavening';

export type ValidationStatus =
  | 'Validated'
  | 'Pending Lab'
  | 'Review Variance'
  | 'Draft Formulation';

export type SentimentPolarity = 'Positive' | 'Neutral' | 'Negative';

export interface NutritionalProfile {
  calories: number; // kcal per serving or per 100g
  protein: number; // g
  carbohydrates: number; // g
  fat: number; // g
  fibre: number; // g
  sugar?: number; // g
  ironMg?: number; // mg
  calciumMg?: number; // mg
}

export interface MilletVariety {
  id: string;
  name: string;
  commonAlias: string;
  botanicalName: string;
  originRegion: string;
  grainColor: string;
  recommendedMaxIncorporationPct: number;
  waterAbsorptionPct: number;
  glutenFree: boolean;
  flavorProfile: string;
  bakingNotes: string;
  imageUrl?: string;
  accentColor: string;
  nutritionPer100g: NutritionalProfile;
}

export type IngredientCategory =
  | 'Millet Flour'
  | 'Base Flour'
  | 'Protein & Binder'
  | 'Sweetener'
  | 'Fat & Oil'
  | 'Liquid'
  | 'Leavening & Salt'
  | 'Inclusions & Spices';

export interface Ingredient {
  id: string;
  name: string;
  category: IngredientCategory;
  defaultUnit: 'g' | 'ml' | 'tsp';
  functionalRole: string;
  allergens: string;
  costPerKgUsd: number;
  nutritionPer100g: NutritionalProfile;
  sourceNote: string;
}

export interface RecipeIngredient {
  ingredientName: string;
  quantityGrams: number;
  role: string;
  isFlourBlend?: boolean;
}

export interface Recipe {
  id: string;
  name: string;
  productType: BakeryProduct;
  milletVarietyId: string;
  milletVarietyName: string;
  incorporationPct: number;
  totalFlourGrams: number;
  milletFlourGrams: number;
  secondaryFlourName: string;
  secondaryFlourGrams: number;
  objective: NutritionalObjective;
  servings: number;
  preferences: IngredientPreference[];
  ingredients: RecipeIngredient[];
  instructions: string[];
  nutritionPerServing: NutritionalProfile;
  estimatedCostPerServingUsd: number;
  validationStatus: ValidationStatus;
  sourceType: 'Preloaded Demo' | 'Generated Demo' | 'Saved Edit';
  imageUrl?: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConsumerReview {
  id: string;
  recipeId: string;
  recipeName: string;
  reviewerName: string;
  panelType: 'Internal Tasting' | 'Campus Panel' | 'Community Trial' | 'Online Feedback';
  rating: number; // 1-5
  polarity: SentimentPolarity;
  sentimentScore: number; // -1 to 1 illustrative lexicon score
  attributesMentioned: string[];
  comment: string;
  createdAt: string;
}

export interface SensoryEvaluation {
  id: string;
  recipeId: string;
  recipeName: string;
  panelistCode: string;
  sessionDate: string;
  appearance: number; // 1-9 hedonic scale
  aroma: number;
  flavor: number;
  texture: number;
  moistness: number;
  overallAcceptability: number;
  notes: string;
}

export interface LabResult {
  id: string;
  recipeId: string;
  recipeName: string;
  batchCode: string;
  testedDate: string;
  labName: string;
  methodSummary: string;
  status: 'Validated' | 'Pending Lab' | 'Review Variance';
  moisturePct: number;
  ashPct: number;
  predicted: NutritionalProfile;
  actual: NutritionalProfile | null;
  analystNotes: string;
}

export interface ResearchReport {
  id: string;
  title: string;
  leadAuthor: string;
  createdAt: string;
  recipeIds: string[];
  includedSections: string[];
  summaryNote: string;
}

export interface PlatformSettings {
  labName: string;
  leadResearcher: string;
  institution: string;
  defaultFlourGrams: number;
  defaultServings: number;
  weightUnit: 'Metric (g / kcal)' | 'Imperial (oz / kcal)';
  nutritionReferenceBasis: 'Per Serving' | 'Per 100g Finished Product';
  futureApiBaseUrl: string;
  futureDatabaseTarget: string;
  showIllustrativeWarnings: boolean;
}

export interface GeneratorInput {
  productType: BakeryProduct;
  milletVarietyId: string;
  incorporationPct: number;
  objective: NutritionalObjective;
  totalFlourGrams: number;
  servings: number;
  preferences: IngredientPreference[];
  customName?: string;
}

export type ResearchChatMode = 'recipe' | 'experience' | 'paper' | 'open';

export interface ResearchChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  mode: ResearchChatMode;
  createdAt: string;
  experienceMeta?: {
    rating: number;
    texture: string;
    moisture: string;
    sweetness: string;
  };
}

export interface ResearchChatThread {
  id: string;
  title: string;
  attachedRecipeId: string | null;
  messages: ResearchChatMessage[];
  updatedAt: string;
}

export interface MilletPlatformState {
  recipes: Recipe[];
  generatedCount: number;
  milletVarieties: MilletVariety[];
  ingredients: Ingredient[];
  reviews: ConsumerReview[];
  sensoryEvaluations: SensoryEvaluation[];
  labResults: LabResult[];
  reports: ResearchReport[];
  settings: PlatformSettings;
  chatThreads?: ResearchChatThread[];
}
