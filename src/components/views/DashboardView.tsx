import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, FlaskConical, GitCompareArrows } from 'lucide-react';
import {
  ConsumerReview,
  Ingredient,
  LabResult,
  MilletVariety,
  NavigationSection,
  Recipe,
  SensoryEvaluation,
} from '../../types/domain';
import {
  DemonstrationNotice,
  KpiCard,
  PageHeader,
  SafeImage,
  SectionCard,
  primaryButtonClass,
  secondaryButtonClass,
} from '../ui/Primitives';

export function DashboardView({
  recipes,
  millets,
  ingredients,
  generatedCount,
  reviews,
  sensoryEvaluations,
  labResults,
  showWarnings,
  onNavigate,
  onOpenRecipeInGenerator,
  onCompareRecipe,
}: {
  recipes: Recipe[];
  millets: MilletVariety[];
  ingredients: Ingredient[];
  generatedCount: number;
  reviews: ConsumerReview[];
  sensoryEvaluations: SensoryEvaluation[];
  labResults: LabResult[];
  showWarnings: boolean;
  onNavigate: (section: NavigationSection) => void;
  onOpenRecipeInGenerator: (recipe: Recipe) => void;
  onCompareRecipe: (recipeId: string) => void;
}) {
  const pendingValidations = labResults.filter((r) => r.status === 'Pending Lab').length;
  const featuredRecipe =
    recipes.find((r) => r.id === 'MLT-MUF-001') ?? recipes[0];

  const positiveShare =
    reviews.length > 0
      ? Math.round((reviews.filter((r) => r.polarity === 'Positive').length / reviews.length) * 100)
      : 0;

  const avgHedonic =
    sensoryEvaluations.length > 0
      ? (
          sensoryEvaluations.reduce((sum, s) => sum + s.overallAcceptability, 0) /
          sensoryEvaluations.length
        ).toFixed(1)
      : '—';

  const macroChartData = recipes.slice(0, 5).map((r) => ({
    name: r.productType === 'Muffins' ? 'Pearl Muffins' : r.name.split(' ').slice(0, 2).join(' '),
    Protein: r.nutritionPerServing.protein,
    Fibre: r.nutritionPerServing.fibre,
    Fat: r.nutritionPerServing.fat,
    incorporation: r.incorporationPct,
  }));

  const validationCounts = [
    {
      name: 'Validated',
      count: labResults.filter((l) => l.status === 'Validated').length,
      color: '#2B4A34',
    },
    {
      name: 'Pending Lab',
      count: labResults.filter((l) => l.status === 'Pending Lab').length,
      color: '#9A7742',
    },
    {
      name: 'Review Variance',
      count: labResults.filter((l) => l.status === 'Review Variance').length,
      color: '#B85D3E',
    },
  ];

  const sensoryByRecipe = recipes
    .map((r) => {
      const items = sensoryEvaluations.filter((s) => s.recipeId === r.id);
      if (!items.length) return null;
      const avg = items.reduce((a, b) => a + b.overallAcceptability, 0) / items.length;
      return {
        name: r.milletVarietyName.replace(' millet', ''),
        score: Number(avg.toFixed(1)),
        incorporation: r.incorporationPct,
      };
    })
    .filter(Boolean) as Array<{ name: string; score: number; incorporation: number }>;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Research Overview"
        subtitle="Workspace summary for millet-based bakery formulations, nutritional estimates, panelist sensory evaluations, and laboratory validation batches."
        actions={
          <>
            <button
              type="button"
              onClick={() => onNavigate('comparison')}
              className={secondaryButtonClass}
            >
              <GitCompareArrows className="w-4 h-4" aria-hidden="true" />
              Compare Recipes
            </button>
            <button
              type="button"
              onClick={() => onNavigate('generator')}
              className={primaryButtonClass}
            >
              <FlaskConical className="w-4 h-4" aria-hidden="true" />
              Open Recipe Generator
            </button>
          </>
        }
      />

      {showWarnings && <DemonstrationNotice compact />}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <KpiCard
          label="Saved Recipes"
          value={recipes.length}
          context="Illustrative formulations"
          onClick={() => onNavigate('comparison')}
        />
        <KpiCard
          label="Millet Varieties"
          value={millets.length}
          context="Grain profiles indexed"
          onClick={() => onNavigate('millets')}
        />
        <KpiCard
          label="Ingredients"
          value={ingredients.length}
          context="Nutritional records"
          onClick={() => onNavigate('ingredients')}
        />
        <KpiCard
          label="Generated Formulations"
          value={generatedCount}
          context="Rule-based demo runs"
          onClick={() => onNavigate('generator')}
        />
        <KpiCard
          label="Pending Validations"
          value={pendingValidations}
          context={`Avg hedonic ${avgHedonic} / 9`}
          onClick={() => onNavigate('validation')}
        />
      </div>

      {/* Featured Demonstration Formulation Split */}
      {featuredRecipe && (
        <section className="bg-[#FFFDF8] border border-[#D8C6A5] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 relative min-h-[240px] bg-[#E8D9BF]">
            <SafeImage
              src={featuredRecipe.imageUrl}
              alt={`${featuredRecipe.name} bakery research sample`}
              fallbackTitle={featuredRecipe.name}
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
          </div>
          <div className="lg:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-2.5">
              <div className="text-xs text-[#73604E] flex flex-wrap items-center gap-2">
                <span>Preloaded Demonstration Formulation</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{featuredRecipe.id}</span>
                <span aria-hidden="true">·</span>
                <span>{featuredRecipe.validationStatus}</span>
              </div>
              <h2 className="font-display text-2xl font-semibold text-[#3E332A]">
                {featuredRecipe.name}
              </h2>
              <p className="text-sm text-[#57483B] leading-relaxed">
                {featuredRecipe.milletVarietyName} incorporated at{' '}
                <span className="font-mono tabular-nums font-medium">{featuredRecipe.incorporationPct}%</span>{' '}
                of total flour (<span className="font-mono tabular-nums">{featuredRecipe.milletFlourGrams} g</span>{' '}
                {featuredRecipe.milletVarietyName.toLowerCase()} flour and{' '}
                <span className="font-mono tabular-nums">{featuredRecipe.secondaryFlourGrams} g</span>{' '}
                {featuredRecipe.secondaryFlourName.toLowerCase()} in{' '}
                <span className="font-mono tabular-nums">{featuredRecipe.totalFlourGrams} g</span> total flour).
                Yields <span className="font-mono tabular-nums">{featuredRecipe.servings}</span> servings.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 py-4 border-y border-[#E8D9BF]">
              <div>
                <p className="text-[11px] text-[#73604E]">Calories</p>
                <p className="font-mono tabular-nums text-lg font-semibold text-[#2B4A34] mt-0.5">
                  {featuredRecipe.nutritionPerServing.calories}
                  <span className="text-xs font-normal text-[#73604E] ml-1">kcal</span>
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#73604E]">Protein</p>
                <p className="font-mono tabular-nums text-lg font-semibold text-[#2B4A34] mt-0.5">
                  {featuredRecipe.nutritionPerServing.protein}
                  <span className="text-xs font-normal text-[#73604E] ml-1">g</span>
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#73604E]">Carbohydrates</p>
                <p className="font-mono tabular-nums text-lg font-semibold text-[#2B4A34] mt-0.5">
                  {featuredRecipe.nutritionPerServing.carbohydrates}
                  <span className="text-xs font-normal text-[#73604E] ml-1">g</span>
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#73604E]">Fat</p>
                <p className="font-mono tabular-nums text-lg font-semibold text-[#2B4A34] mt-0.5">
                  {featuredRecipe.nutritionPerServing.fat}
                  <span className="text-xs font-normal text-[#73604E] ml-1">g</span>
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#73604E]">Fibre</p>
                <p className="font-mono tabular-nums text-lg font-semibold text-[#2B4A34] mt-0.5">
                  {featuredRecipe.nutritionPerServing.fibre}
                  <span className="text-xs font-normal text-[#73604E] ml-1">g</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[11px] text-[#8D7966]">
                Per muffin estimate · Illustrative only, not scientifically validated
              </p>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onCompareRecipe(featuredRecipe.id)}
                  className={secondaryButtonClass}
                >
                  Add to Comparison
                </button>
                <button
                  type="button"
                  onClick={() => onOpenRecipeInGenerator(featuredRecipe)}
                  className={primaryButtonClass}
                >
                  Inspect &amp; Edit
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <SectionCard
          title="Macronutrient Density Across Saved Formulations"
          description="Estimated grams per serving (illustrative demonstration values)"
          className="lg:col-span-7"
          headerRight={
            <button
              type="button"
              onClick={() => onNavigate('nutrition')}
              className="text-xs font-medium text-[#2B4A34] hover:underline cursor-pointer"
            >
              Open Analyzer
            </button>
          }
        >
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={macroChartData} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8D9BF" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#73604E', fontSize: 12 }} axisLine={{ stroke: '#D8C6A5' }} tickLine={false} />
                <YAxis tick={{ fill: '#73604E', fontSize: 12 }} axisLine={false} tickLine={false} unit="g" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFDF8',
                    borderColor: '#D8C6A5',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Protein" fill="#2B4A34" radius={[4, 4, 0, 0]} maxBarSize={28} />
                <Bar dataKey="Fat" fill="#9A7742" radius={[4, 4, 0, 0]} maxBarSize={28} />
                <Bar dataKey="Fibre" fill="#7B967F" radius={[4, 4, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard
          title="Validation Pipeline & Panel Sentiment"
          description={`${positiveShare}% positive consumer reviews across ${reviews.length} logged notes`}
          className="lg:col-span-5"
          headerRight={
            <button
              type="button"
              onClick={() => onNavigate('validation')}
              className="text-xs font-medium text-[#2B4A34] hover:underline cursor-pointer"
            >
              View Lab Log
            </button>
          }
        >
          <div className="h-[190px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={validationCounts} layout="vertical" margin={{ top: 4, right: 20, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8D9BF" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fill: '#73604E', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" width={104} tick={{ fill: '#57483B', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFDF8',
                    borderColor: '#D8C6A5',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={22}>
                  {validationCounts.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="pt-4 mt-2 border-t border-[#E8D9BF] grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-[11px] text-[#73604E]">Positive Reviews</p>
              <p className="font-mono tabular-nums text-lg font-semibold text-[#2B4A34] mt-0.5">
                {positiveShare}%
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#73604E]">Mean Hedonic</p>
              <p className="font-mono tabular-nums text-lg font-semibold text-[#2B4A34] mt-0.5">
                {avgHedonic}
                <span className="text-xs font-normal text-[#73604E]">/9</span>
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#73604E]">Sensory Logs</p>
              <p className="font-mono tabular-nums text-lg font-semibold text-[#2B4A34] mt-0.5">
                {sensoryEvaluations.length}
              </p>
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Bottom Table + Sensory Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <SectionCard
          title="Recent Formulations & Validation Status"
          description="Select a row to open in the formulation workspace"
          className="lg:col-span-8"
          noPadding
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E8D9BF] text-[11px] font-medium text-[#73604E]">
                  <th className="py-3 pl-5 pr-3">Recipe</th>
                  <th className="py-3 px-3">Millet</th>
                  <th className="py-3 px-3 text-right">Incorp.</th>
                  <th className="py-3 px-3 text-right">kcal / serv</th>
                  <th className="py-3 px-3 text-right">Protein</th>
                  <th className="py-3 pl-3 pr-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8D9BF] text-[13px]">
                {recipes.map((recipe) => (
                  <tr
                    key={recipe.id}
                    onClick={() => onOpenRecipeInGenerator(recipe)}
                    className="hover:bg-[#F2E8D5]/60 transition-colors cursor-pointer"
                  >
                    <td className="py-3 pl-5 pr-3">
                      <p className="font-medium text-[#3E332A]">{recipe.name}</p>
                      <p className="text-[11px] font-mono text-[#8D7966]">{recipe.id} · {recipe.productType}</p>
                    </td>
                    <td className="py-3 px-3 text-[#57483B]">{recipe.milletVarietyName}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#3E332A]">
                      {recipe.incorporationPct}%
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#3E332A]">
                      {recipe.nutritionPerServing.calories}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#3E332A]">
                      {recipe.nutritionPerServing.protein} g
                    </td>
                    <td className="py-3 pl-3 pr-5">
                      <span
                        className={`text-xs font-medium ${
                          recipe.validationStatus === 'Validated'
                            ? 'text-[#2B4A34]'
                            : recipe.validationStatus === 'Review Variance'
                            ? 'text-[#B85D3E]'
                            : 'text-[#9A7742]'
                        }`}
                      >
                        {recipe.validationStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <SectionCard
          title="Overall Acceptability (1–9 Scale)"
          description="Average sensory panel score by grain base"
          className="lg:col-span-4"
        >
          <div className="space-y-4">
            {sensoryByRecipe.map((item) => (
              <div key={item.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#3E332A]">
                    {item.name} ({item.incorporation}%)
                  </span>
                  <span className="font-mono tabular-nums text-[#2B4A34] font-medium">
                    {item.score} / 9
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#E8D9BF] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#2B4A34]"
                    style={{ width: `${(item.score / 9) * 100}%` }}
                  />
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() => onNavigate('validation')}
              className="w-full mt-2 py-2 text-xs font-medium text-[#2B4A34] border border-[#C4AF89] rounded-lg hover:bg-[#F2E8D5] transition-colors cursor-pointer"
            >
              Record New Sensory Panel
            </button>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
