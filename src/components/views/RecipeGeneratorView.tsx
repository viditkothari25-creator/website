import React, { useEffect, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Check, Edit3, FlaskConical, GitCompareArrows, RefreshCw, Save } from 'lucide-react';
import {
  BakeryProduct,
  GeneratorInput,
  IngredientPreference,
  MilletVariety,
  NutritionalObjective,
  Recipe,
} from '../../types/domain';
import {
  DemonstrationNotice,
  FieldLabel,
  Modal,
  PageHeader,
  SafeImage,
  SectionCard,
  inputClassName,
  primaryButtonClass,
  secondaryButtonClass,
} from '../ui/Primitives';

const PRODUCT_OPTIONS: BakeryProduct[] = [
  'Muffins',
  'Bread Loaf',
  'Cookies',
  'Crackers',
  'Flatbread',
  'Scones',
];

const OBJECTIVE_OPTIONS: NutritionalObjective[] = [
  'High protein',
  'High fibre',
  'Balanced macros',
  'Lower glycemic',
  'Lower calorie',
];

const PREFERENCE_OPTIONS: IngredientPreference[] = [
  'Whole wheat blend',
  'No refined sugar',
  'Dairy-free option',
  'Eggless compatible',
  'High omega seeds',
  'Natural leavening',
];

export function RecipeGeneratorView({
  millets,
  activeRecipe,
  savedRecipeIds,
  showWarnings,
  onGenerate,
  onSaveRecipe,
  onUpdateRecipe,
  onCompareRecipe,
}: {
  millets: MilletVariety[];
  activeRecipe: Recipe;
  savedRecipeIds: string[];
  showWarnings: boolean;
  onGenerate: (input: GeneratorInput) => Recipe;
  onSaveRecipe: (recipe: Recipe) => void;
  onUpdateRecipe: (recipe: Recipe) => void;
  onCompareRecipe: (recipe: Recipe) => void;
}) {
  const [productType, setProductType] = useState<BakeryProduct>(activeRecipe.productType);
  const [milletVarietyId, setMilletVarietyId] = useState<string>(activeRecipe.milletVarietyId);
  const [incorporationPct, setIncorporationPct] = useState<number>(activeRecipe.incorporationPct);
  const [objective, setObjective] = useState<NutritionalObjective>(activeRecipe.objective);
  const [totalFlourGrams, setTotalFlourGrams] = useState<number>(activeRecipe.totalFlourGrams);
  const [servings, setServings] = useState<number>(activeRecipe.servings);
  const [preferences, setPreferences] = useState<IngredientPreference[]>(activeRecipe.preferences);

  const [displayedRecipe, setDisplayedRecipe] = useState<Recipe>(activeRecipe);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editName, setEditName] = useState(activeRecipe.name);
  const [editNotes, setEditNotes] = useState(activeRecipe.notes);
  const [editServings, setEditServings] = useState(activeRecipe.servings);
  const [editCalories, setEditCalories] = useState(activeRecipe.nutritionPerServing.calories);
  const [editProtein, setEditProtein] = useState(activeRecipe.nutritionPerServing.protein);
  const [editCarbs, setEditCarbs] = useState(activeRecipe.nutritionPerServing.carbohydrates);
  const [editFat, setEditFat] = useState(activeRecipe.nutritionPerServing.fat);
  const [editFibre, setEditFibre] = useState(activeRecipe.nutritionPerServing.fibre);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    setDisplayedRecipe(activeRecipe);
    setProductType(activeRecipe.productType);
    setMilletVarietyId(activeRecipe.milletVarietyId);
    setIncorporationPct(activeRecipe.incorporationPct);
    setObjective(activeRecipe.objective);
    setTotalFlourGrams(activeRecipe.totalFlourGrams);
    setServings(activeRecipe.servings);
    setPreferences(activeRecipe.preferences);
  }, [activeRecipe]);

  const selectedMillet = millets.find((m) => m.id === milletVarietyId) ?? millets[0];
  const liveMilletGrams = Number(((totalFlourGrams * incorporationPct) / 100).toFixed(1));
  const liveSecondaryGrams = Number((totalFlourGrams - liveMilletGrams).toFixed(1));
  const isSaved = savedRecipeIds.includes(displayedRecipe.id);

  const togglePreference = (pref: IngredientPreference) => {
    setPreferences((prev) =>
      prev.includes(pref) ? prev.filter((p) => p !== pref) : [...prev, pref]
    );
  };

  const handleGenerateClick = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const generated = onGenerate({
      productType,
      milletVarietyId,
      incorporationPct,
      objective,
      totalFlourGrams,
      servings,
      preferences,
    });
    setDisplayedRecipe(generated);
    setJustSaved(false);
  };

  const handleSaveClick = () => {
    onSaveRecipe(displayedRecipe);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2200);
  };

  const openEdit = () => {
    setEditName(displayedRecipe.name);
    setEditNotes(displayedRecipe.notes);
    setEditServings(displayedRecipe.servings);
    setEditCalories(displayedRecipe.nutritionPerServing.calories);
    setEditProtein(displayedRecipe.nutritionPerServing.protein);
    setEditCarbs(displayedRecipe.nutritionPerServing.carbohydrates);
    setEditFat(displayedRecipe.nutritionPerServing.fat);
    setEditFibre(displayedRecipe.nutritionPerServing.fibre);
    setEditModalOpen(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: Recipe = {
      ...displayedRecipe,
      name: editName.trim() || displayedRecipe.name,
      notes: editNotes.trim(),
      servings: Math.max(1, Number(editServings) || 1),
      sourceType: 'Saved Edit',
      nutritionPerServing: {
        ...displayedRecipe.nutritionPerServing,
        calories: Math.max(0, Number(editCalories) || 0),
        protein: Math.max(0, Number(editProtein) || 0),
        carbohydrates: Math.max(0, Number(editCarbs) || 0),
        fat: Math.max(0, Number(editFat) || 0),
        fibre: Math.max(0, Number(editFibre) || 0),
      },
      updatedAt: new Date().toISOString(),
    };
    setDisplayedRecipe(updated);
    onUpdateRecipe(updated);
    setEditModalOpen(false);
  };

  const energyBreakdown = [
    { name: 'Protein', value: Math.round(displayedRecipe.nutritionPerServing.protein * 4), color: '#2B4A34' },
    { name: 'Carbs', value: Math.round(displayedRecipe.nutritionPerServing.carbohydrates * 4), color: '#7B967F' },
    { name: 'Fat', value: Math.round(displayedRecipe.nutritionPerServing.fat * 9), color: '#9A7742' },
  ];

  const loadPresetDemo = () => {
    setProductType('Muffins');
    setMilletVarietyId('millet-pearl');
    setIncorporationPct(65);
    setObjective('High protein');
    setTotalFlourGrams(250);
    setServings(10);
    setPreferences(['Whole wheat blend', 'No refined sugar']);
    const demo = onGenerate({
      productType: 'Muffins',
      milletVarietyId: 'millet-pearl',
      incorporationPct: 65,
      objective: 'High protein',
      totalFlourGrams: 250,
      servings: 10,
      preferences: ['Whole wheat blend', 'No refined sugar'],
    });
    setDisplayedRecipe(demo);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Recipe Generator"
        subtitle="Configure target bakery matrix, millet flour incorporation ratio, nutritional objective, and batch yield to produce a structured sample formulation."
        actions={
          <button type="button" onClick={loadPresetDemo} className={secondaryButtonClass}>
            Load Preloaded Muffins Demo
          </button>
        }
      />

      {showWarnings && (
        <DemonstrationNotice
          compact
          message="Rule-based demonstration engine: formulations are computed deterministically from reference ingredient ratios so you can test the full workflow. No trained GAN, VAE, or predictive ML model is connected yet."
        />
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Form Panel */}
        <SectionCard
          title="Formulation Parameters"
          description="Adjusting sliders updates the live flour-blend calculation immediately."
          className="xl:col-span-5"
        >
          <form onSubmit={handleGenerateClick} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel htmlFor="gen-product">Bakery Product</FieldLabel>
                <select
                  id="gen-product"
                  value={productType}
                  onChange={(e) => setProductType(e.target.value as BakeryProduct)}
                  className={inputClassName}
                >
                  {PRODUCT_OPTIONS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <FieldLabel htmlFor="gen-millet">Millet Variety</FieldLabel>
                <select
                  id="gen-millet"
                  value={milletVarietyId}
                  onChange={(e) => setMilletVarietyId(e.target.value)}
                  className={inputClassName}
                >
                  {millets.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.commonAlias})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Incorporation Slider */}
            <div className="p-4 rounded-lg bg-[#F2E8D5] border border-[#E8D9BF] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="gen-incorp" className="text-xs font-medium text-[#3E332A]">
                  Millet Incorporation Percentage
                </label>
                <span className="font-mono tabular-nums text-base font-semibold text-[#2B4A34]">
                  {incorporationPct}%
                </span>
              </div>
              <input
                id="gen-incorp"
                type="range"
                min={10}
                max={100}
                step={5}
                value={incorporationPct}
                onChange={(e) => setIncorporationPct(Number(e.target.value))}
                className="millet-slider"
              />
              <div className="flex items-center justify-between text-[11px] text-[#73604E]">
                <span>10% mild blend</span>
                <span>Rec. max {selectedMillet.recommendedMaxIncorporationPct}%</span>
                <span>100% pure</span>
              </div>

              {/* Live Flour Split Bar */}
              <div className="pt-2 border-t border-[#D8C6A5] space-y-1.5">
                <div className="h-2.5 rounded-full overflow-hidden flex bg-[#D8C6A5]">
                  <div
                    className="h-full bg-[#2B4A34] transition-all duration-150"
                    style={{ width: `${incorporationPct}%` }}
                  />
                  <div
                    className="h-full bg-[#9A7742] transition-all duration-150"
                    style={{ width: `${100 - incorporationPct}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs font-mono tabular-nums text-[#57483B]">
                  <span>
                    {selectedMillet.name}: {liveMilletGrams} g
                  </span>
                  <span>Secondary: {liveSecondaryGrams} g</span>
                </div>
              </div>
            </div>

            <div>
              <FieldLabel htmlFor="gen-objective">Nutritional Objective</FieldLabel>
              <select
                id="gen-objective"
                value={objective}
                onChange={(e) => setObjective(e.target.value as NutritionalObjective)}
                className={inputClassName}
              >
                {OBJECTIVE_OPTIONS.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <FieldLabel htmlFor="gen-flour" hint="grams">
                  Total Flour Weight
                </FieldLabel>
                <input
                  id="gen-flour"
                  type="number"
                  min={100}
                  max={5000}
                  step={10}
                  value={totalFlourGrams}
                  onChange={(e) => setTotalFlourGrams(Math.max(100, Number(e.target.value) || 250))}
                  className={`${inputClassName} font-mono tabular-nums`}
                />
              </div>

              <div>
                <FieldLabel htmlFor="gen-servings" hint="units">
                  Batch Size / Servings
                </FieldLabel>
                <input
                  id="gen-servings"
                  type="number"
                  min={1}
                  max={100}
                  value={servings}
                  onChange={(e) => setServings(Math.max(1, Number(e.target.value) || 1))}
                  className={`${inputClassName} font-mono tabular-nums`}
                />
              </div>
            </div>

            <div>
              <FieldLabel>Ingredient Preferences</FieldLabel>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1">
                {PREFERENCE_OPTIONS.map((pref) => {
                  const checked = preferences.includes(pref);
                  return (
                    <label
                      key={pref}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                        checked
                          ? 'bg-[#E5ECE4] border-[#2B4A34]/40 text-[#2B4A34] font-medium'
                          : 'bg-[#FFFDF8] border-[#D8C6A5] text-[#57483B] hover:bg-[#F2E8D5]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => togglePreference(pref)}
                        className="accent-[#2B4A34] w-3.5 h-3.5"
                      />
                      <span>{pref}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <button type="submit" className={`${primaryButtonClass} w-full py-2.5`}>
              <FlaskConical className="w-4 h-4" aria-hidden="true" />
              Generate Recipe
            </button>
          </form>
        </SectionCard>

        {/* Right Output Panel */}
        <div className="xl:col-span-7 space-y-5">
          <section className="bg-[#FFFDF8] border border-[#D8C6A5] rounded-xl overflow-hidden">
            {/* Output Header */}
            <div className="p-5 sm:p-6 border-b border-[#E8D9BF] flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1.5 min-w-0">
                <div className="text-xs text-[#73604E] flex flex-wrap items-center gap-2">
                  <span className="font-mono font-medium text-[#2B4A34]">{displayedRecipe.id}</span>
                  <span aria-hidden="true">·</span>
                  <span>{displayedRecipe.sourceType}</span>
                  <span aria-hidden="true">·</span>
                  <span>{displayedRecipe.objective}</span>
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#3E332A]">
                  {displayedRecipe.name}
                </h2>
                <p className="text-xs text-[#73604E]">
                  {displayedRecipe.productType} · {displayedRecipe.servings} servings · Estimated cost{' '}
                  <span className="font-mono tabular-nums">
                    ${displayedRecipe.estimatedCostPerServingUsd.toFixed(2)}
                  </span>{' '}
                  / serving (illustrative)
                </p>
              </div>
              {displayedRecipe.imageUrl && (
                <div className="w-24 h-20 rounded-lg overflow-hidden border border-[#D8C6A5] shrink-0 hidden sm:block">
                  <SafeImage
                    src={displayedRecipe.imageUrl}
                    alt={displayedRecipe.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>

            {/* Action Toolbar */}
            <div className="px-5 sm:px-6 py-3 bg-[#F2E8D5]/70 border-b border-[#E8D9BF] flex flex-wrap items-center gap-2">
              <button type="button" onClick={handleSaveClick} className={primaryButtonClass}>
                {justSaved || isSaved ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    {justSaved ? 'Saved to Library' : 'Saved'}
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" aria-hidden="true" />
                    Save Recipe
                  </>
                )}
              </button>
              <button type="button" onClick={openEdit} className={secondaryButtonClass}>
                <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleGenerateClick()}
                className={secondaryButtonClass}
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                Regenerate
              </button>
              <button
                type="button"
                onClick={() => onCompareRecipe(displayedRecipe)}
                className={secondaryButtonClass}
              >
                <GitCompareArrows className="w-3.5 h-3.5" aria-hidden="true" />
                Compare
              </button>
            </div>

            {/* Flour Incorporation Breakdown */}
            <div className="p-5 sm:p-6 border-b border-[#E8D9BF] space-y-3">
              <h3 className="text-xs font-semibold text-[#57483B]">
                Millet Incorporation Calculation
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-lg bg-[#F2E8D5] border border-[#E8D9BF]">
                  <p className="text-[11px] text-[#73604E]">Total Flour Base</p>
                  <p className="font-mono tabular-nums text-lg font-semibold text-[#3E332A] mt-0.5">
                    {displayedRecipe.totalFlourGrams} g
                  </p>
                </div>
                <div className="p-3.5 rounded-lg bg-[#E5ECE4] border border-[#C0D0BF]">
                  <p className="text-[11px] text-[#4B704F]">
                    {displayedRecipe.milletVarietyName} ({displayedRecipe.incorporationPct}%)
                  </p>
                  <p className="font-mono tabular-nums text-lg font-semibold text-[#2B4A34] mt-0.5">
                    {displayedRecipe.milletFlourGrams} g
                  </p>
                </div>
                <div className="p-3.5 rounded-lg bg-[#F2E8D5] border border-[#E8D9BF]">
                  <p className="text-[11px] text-[#73604E]">
                    {displayedRecipe.secondaryFlourName} ({100 - displayedRecipe.incorporationPct}%)
                  </p>
                  <p className="font-mono tabular-nums text-lg font-semibold text-[#3E332A] mt-0.5">
                    {displayedRecipe.secondaryFlourGrams} g
                  </p>
                </div>
              </div>
            </div>

            {/* Estimated Nutrition Per Serving */}
            <div className="p-5 sm:p-6 border-b border-[#E8D9BF]">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h3 className="text-xs font-semibold text-[#57483B]">
                  Estimated Nutritional Profile per Serving
                </h3>
                <span className="text-[11px] text-[#8D7966]">
                  Illustrative estimate · not scientifically validated
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="p-3 rounded-lg border border-[#E8D9BF] bg-[#FBF6EC]">
                    <p className="text-[11px] text-[#73604E]">Calories</p>
                    <p className="font-mono tabular-nums text-xl font-semibold text-[#2B4A34] mt-0.5">
                      {displayedRecipe.nutritionPerServing.calories}
                      <span className="text-xs font-normal text-[#73604E] ml-1">kcal</span>
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border border-[#E8D9BF] bg-[#FBF6EC]">
                    <p className="text-[11px] text-[#73604E]">Protein</p>
                    <p className="font-mono tabular-nums text-xl font-semibold text-[#2B4A34] mt-0.5">
                      {displayedRecipe.nutritionPerServing.protein}
                      <span className="text-xs font-normal text-[#73604E] ml-1">g</span>
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border border-[#E8D9BF] bg-[#FBF6EC]">
                    <p className="text-[11px] text-[#73604E]">Carbohydrates</p>
                    <p className="font-mono tabular-nums text-xl font-semibold text-[#2B4A34] mt-0.5">
                      {displayedRecipe.nutritionPerServing.carbohydrates}
                      <span className="text-xs font-normal text-[#73604E] ml-1">g</span>
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border border-[#E8D9BF] bg-[#FBF6EC]">
                    <p className="text-[11px] text-[#73604E]">Fat</p>
                    <p className="font-mono tabular-nums text-xl font-semibold text-[#2B4A34] mt-0.5">
                      {displayedRecipe.nutritionPerServing.fat}
                      <span className="text-xs font-normal text-[#73604E] ml-1">g</span>
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border border-[#E8D9BF] bg-[#FBF6EC]">
                    <p className="text-[11px] text-[#73604E]">Fibre</p>
                    <p className="font-mono tabular-nums text-xl font-semibold text-[#2B4A34] mt-0.5">
                      {displayedRecipe.nutritionPerServing.fibre}
                      <span className="text-xs font-normal text-[#73604E] ml-1">g</span>
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border border-[#E8D9BF] bg-[#FBF6EC]">
                    <p className="text-[11px] text-[#73604E]">Yield</p>
                    <p className="font-mono tabular-nums text-xl font-semibold text-[#2B4A34] mt-0.5">
                      {displayedRecipe.servings}
                      <span className="text-xs font-normal text-[#73604E] ml-1">serv</span>
                    </p>
                  </div>
                </div>

                <div className="md:col-span-4 h-[150px] flex flex-col items-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={energyBreakdown}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={36}
                        outerRadius={56}
                        paddingAngle={2}
                      >
                        {energyBreakdown.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(val) => [`${val} kcal`, '']}
                        contentStyle={{
                          backgroundColor: '#FFFDF8',
                          borderColor: '#D8C6A5',
                          borderRadius: '8px',
                          fontSize: '12px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex items-center gap-3 text-[11px] text-[#73604E]">
                    {energyBreakdown.map((b) => (
                      <span key={b.name} className="inline-flex items-center gap-1">
                        <span
                          className="w-2 h-2 rounded-sm"
                          style={{ backgroundColor: b.color }}
                        />
                        {b.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Ingredient Quantities Table */}
            <div className="p-5 sm:p-6 border-b border-[#E8D9BF]">
              <h3 className="text-xs font-semibold text-[#57483B] mb-3">
                Ingredient Quantities (Full Batch)
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E8D9BF] text-[11px] font-medium text-[#73604E]">
                      <th className="py-2 pr-3">Ingredient</th>
                      <th className="py-2 px-3">Functional Role</th>
                      <th className="py-2 pl-3 text-right">Quantity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8D9BF] text-[13px]">
                    {displayedRecipe.ingredients.map((item, idx) => (
                      <tr key={`${item.ingredientName}-${idx}`}>
                        <td className="py-2.5 pr-3 font-medium text-[#3E332A]">
                          {item.ingredientName}
                        </td>
                        <td className="py-2.5 px-3 text-xs text-[#73604E]">{item.role}</td>
                        <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-[#2B4A34] font-medium whitespace-nowrap">
                          {item.quantityGrams} g
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Preparation Instructions */}
            <div className="p-5 sm:p-6 space-y-3">
              <h3 className="text-xs font-semibold text-[#57483B]">
                Preparation Instructions
              </h3>
              <ol className="space-y-2.5">
                {displayedRecipe.instructions.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-[13px] text-[#57483B] leading-relaxed">
                    <span className="font-mono tabular-nums text-xs font-semibold text-[#2B4A34] mt-0.5 shrink-0 w-5">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
              {displayedRecipe.notes && (
                <p className="pt-3 border-t border-[#E8D9BF] text-xs text-[#73604E] italic">
                  Note: {displayedRecipe.notes}
                </p>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Edit Formulation Modal */}
      <Modal
        open={editModalOpen}
        title="Edit Formulation Details"
        subtitle={`Updating ${displayedRecipe.id} (changes persist in local demo storage)`}
        onClose={() => setEditModalOpen(false)}
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div>
            <FieldLabel htmlFor="edit-name">Recipe Name</FieldLabel>
            <input
              id="edit-name"
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className={inputClassName}
              required
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <FieldLabel htmlFor="edit-serv">Servings</FieldLabel>
              <input id="edit-serv" type="number" min={1} value={editServings} onChange={(e) => setEditServings(Number(e.target.value))} className={`${inputClassName} font-mono tabular-nums`} />
            </div>
            <div>
              <FieldLabel htmlFor="edit-cal">Calories (kcal)</FieldLabel>
              <input id="edit-cal" type="number" value={editCalories} onChange={(e) => setEditCalories(Number(e.target.value))} className={`${inputClassName} font-mono tabular-nums`} />
            </div>
            <div>
              <FieldLabel htmlFor="edit-pro">Protein (g)</FieldLabel>
              <input id="edit-pro" type="number" step="0.1" value={editProtein} onChange={(e) => setEditProtein(Number(e.target.value))} className={`${inputClassName} font-mono tabular-nums`} />
            </div>
            <div>
              <FieldLabel htmlFor="edit-carb">Carbs (g)</FieldLabel>
              <input id="edit-carb" type="number" step="0.1" value={editCarbs} onChange={(e) => setEditCarbs(Number(e.target.value))} className={`${inputClassName} font-mono tabular-nums`} />
            </div>
            <div>
              <FieldLabel htmlFor="edit-fat">Fat (g)</FieldLabel>
              <input id="edit-fat" type="number" step="0.1" value={editFat} onChange={(e) => setEditFat(Number(e.target.value))} className={`${inputClassName} font-mono tabular-nums`} />
            </div>
            <div>
              <FieldLabel htmlFor="edit-fib">Fibre (g)</FieldLabel>
              <input id="edit-fib" type="number" step="0.1" value={editFibre} onChange={(e) => setEditFibre(Number(e.target.value))} className={`${inputClassName} font-mono tabular-nums`} />
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="edit-notes">Research Notes</FieldLabel>
            <textarea
              id="edit-notes"
              rows={3}
              value={editNotes}
              onChange={(e) => setEditNotes(e.target.value)}
              className={inputClassName}
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setEditModalOpen(false)} className={secondaryButtonClass}>
              Cancel
            </button>
            <button type="submit" className={primaryButtonClass}>
              Save Changes
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
