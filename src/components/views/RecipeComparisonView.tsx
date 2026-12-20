import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Check, Plus, X } from 'lucide-react';
import { Recipe } from '../../types/domain';
import {
  DemonstrationNotice,
  EmptyState,
  PageHeader,
  SectionCard,
} from '../ui/Primitives';

const SERIES_COLORS = ['#2B4A34', '#9A7742', '#7B967F', '#B85D3E'];

export function RecipeComparisonView({
  recipes,
  selectedIds,
  showWarnings,
  onToggleId,
  onOpenRecipe,
}: {
  recipes: Recipe[];
  selectedIds: string[];
  showWarnings: boolean;
  onToggleId: (id: string) => void;
  onOpenRecipe: (recipe: Recipe) => void;
}) {
  const compared = recipes.filter((r) => selectedIds.includes(r.id));

  const chartData = [
    {
      metric: 'Calories (÷10)',
      ...Object.fromEntries(compared.map((r) => [r.id, Number((r.nutritionPerServing.calories / 10).toFixed(1))])),
    },
    {
      metric: 'Protein (g)',
      ...Object.fromEntries(compared.map((r) => [r.id, r.nutritionPerServing.protein])),
    },
    {
      metric: 'Carbs (g)',
      ...Object.fromEntries(compared.map((r) => [r.id, r.nutritionPerServing.carbohydrates])),
    },
    {
      metric: 'Fat (g)',
      ...Object.fromEntries(compared.map((r) => [r.id, r.nutritionPerServing.fat])),
    },
    {
      metric: 'Fibre (g)',
      ...Object.fromEntries(compared.map((r) => [r.id, r.nutritionPerServing.fibre])),
    },
  ];

  const baseline = compared[0];

  const formatDelta = (value: number, base: number, unit: string) => {
    if (!baseline) return '';
    const diff = Number((value - base).toFixed(1));
    if (diff === 0) return 'baseline';
    return `${diff > 0 ? '+' : ''}${diff}${unit}`;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Recipe Comparison"
        subtitle="Select up to 4 saved or generated formulations to compare flour splits, nutritional estimates per serving, and cost benchmarks side by side."
      />

      {showWarnings && (
        <DemonstrationNotice
          compact
          message="Side-by-side comparisons reflect illustrative estimated values per serving and are not scientifically validated laboratory readings."
        />
      )}

      {/* Selector Bar */}
      <SectionCard
        title="Select Formulations to Compare"
        description={`${compared.length} of 4 slots selected. First selected formulation acts as the delta baseline.`}
      >
        <div className="flex flex-wrap gap-2">
          {recipes.map((r) => {
            const active = selectedIds.includes(r.id);
            const disabled = !active && selectedIds.length >= 4;
            return (
              <button
                key={r.id}
                type="button"
                disabled={disabled}
                onClick={() => onToggleId(r.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                  active
                    ? 'bg-[#2B4A34] text-[#FBF6EC] border-[#2B4A34]'
                    : 'bg-[#FFFDF8] text-[#57483B] border-[#D8C6A5] hover:bg-[#F2E8D5]'
                }`}
              >
                {active ? (
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{r.name}</span>
                <span className={`font-mono text-[11px] ${active ? 'text-[#C0D0BF]' : 'text-[#8D7966]'}`}>
                  {r.incorporationPct}%
                </span>
              </button>
            );
          })}
        </div>
      </SectionCard>

      {compared.length === 0 ? (
        <SectionCard>
          <EmptyState
            title="No formulations selected"
            description="Choose at least two formulations above to render the comparison matrix and macronutrient chart."
          />
        </SectionCard>
      ) : (
        <>
          {/* Grouped Bar Chart */}
          <SectionCard
            title="Macronutrient Comparison per Serving"
            description="Calories scaled ÷10 for visual alignment alongside gram macronutrients."
          >
            <div className="h-[290px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 16, left: -12, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8D9BF" vertical={false} />
                  <XAxis dataKey="metric" tick={{ fill: '#57483B', fontSize: 12 }} axisLine={{ stroke: '#D8C6A5' }} tickLine={false} />
                  <YAxis tick={{ fill: '#73604E', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFDF8',
                      borderColor: '#D8C6A5',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  {compared.map((r, idx) => (
                    <Bar
                      key={r.id}
                      dataKey={r.id}
                      name={`${r.productType} (${r.milletVarietyName}, ${r.incorporationPct}%)`}
                      fill={SERIES_COLORS[idx % SERIES_COLORS.length]}
                      radius={[4, 4, 0, 0]}
                      maxBarSize={32}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </SectionCard>

          {/* Matrix Table */}
          <SectionCard
            title="Structured Comparison Matrix"
            description={baseline ? `Delta figures shown relative to ${baseline.name} (${baseline.id}).` : undefined}
            noPadding
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E8D9BF] align-top">
                    <th className="py-4 pl-5 pr-3 text-xs font-medium text-[#73604E] w-48">
                      Parameter
                    </th>
                    {compared.map((r, idx) => (
                      <th key={r.id} className="py-4 px-4 min-w-[190px]">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2 text-[11px] font-mono text-[#73604E]">
                              <span
                                className="w-2.5 h-2.5 rounded-sm shrink-0"
                                style={{ backgroundColor: SERIES_COLORS[idx % SERIES_COLORS.length] }}
                              />
                              <span>{r.id}</span>
                              {idx === 0 && <span>· Baseline</span>}
                            </div>
                            <button
                              type="button"
                              onClick={() => onOpenRecipe(r)}
                              className="text-left text-sm font-semibold text-[#3E332A] hover:text-[#2B4A34] hover:underline mt-1 cursor-pointer"
                            >
                              {r.name}
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => onToggleId(r.id)}
                            aria-label={`Remove ${r.name} from comparison`}
                            className="p-1 text-[#8D7966] hover:text-[#B85D3E] cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8D9BF] text-[13px]">
                  <tr>
                    <td className="py-3 pl-5 pr-3 font-medium text-[#57483B]">Bakery Product</td>
                    {compared.map((r) => (
                      <td key={r.id} className="py-3 px-4 text-[#3E332A]">{r.productType}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pl-5 pr-3 font-medium text-[#57483B]">Primary Millet</td>
                    {compared.map((r) => (
                      <td key={r.id} className="py-3 px-4 text-[#3E332A]">{r.milletVarietyName}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pl-5 pr-3 font-medium text-[#57483B]">Incorporation %</td>
                    {compared.map((r) => (
                      <td key={r.id} className="py-3 px-4 font-mono tabular-nums text-[#2B4A34] font-semibold">
                        {r.incorporationPct}%
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pl-5 pr-3 font-medium text-[#57483B]">Flour Split (g)</td>
                    {compared.map((r) => (
                      <td key={r.id} className="py-3 px-4 font-mono tabular-nums text-xs text-[#57483B]">
                        {r.milletFlourGrams}g millet / {r.secondaryFlourGrams}g other
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pl-5 pr-3 font-medium text-[#57483B]">Objective</td>
                    {compared.map((r) => (
                      <td key={r.id} className="py-3 px-4 text-[#3E332A]">{r.objective}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pl-5 pr-3 font-medium text-[#57483B]">Calories / serv</td>
                    {compared.map((r, idx) => (
                      <td key={r.id} className="py-3 px-4 font-mono tabular-nums">
                        <span className="font-semibold text-[#2B4A34]">{r.nutritionPerServing.calories} kcal</span>
                        {idx > 0 && baseline && (
                          <span className="block text-[11px] text-[#73604E]">
                            {formatDelta(r.nutritionPerServing.calories, baseline.nutritionPerServing.calories, ' kcal')}
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pl-5 pr-3 font-medium text-[#57483B]">Protein / serv</td>
                    {compared.map((r, idx) => (
                      <td key={r.id} className="py-3 px-4 font-mono tabular-nums">
                        <span className="font-semibold text-[#2B4A34]">{r.nutritionPerServing.protein} g</span>
                        {idx > 0 && baseline && (
                          <span className="block text-[11px] text-[#73604E]">
                            {formatDelta(r.nutritionPerServing.protein, baseline.nutritionPerServing.protein, ' g')}
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pl-5 pr-3 font-medium text-[#57483B]">Carbohydrates / serv</td>
                    {compared.map((r, idx) => (
                      <td key={r.id} className="py-3 px-4 font-mono tabular-nums">
                        <span>{r.nutritionPerServing.carbohydrates} g</span>
                        {idx > 0 && baseline && (
                          <span className="block text-[11px] text-[#73604E]">
                            {formatDelta(r.nutritionPerServing.carbohydrates, baseline.nutritionPerServing.carbohydrates, ' g')}
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pl-5 pr-3 font-medium text-[#57483B]">Fat / serv</td>
                    {compared.map((r, idx) => (
                      <td key={r.id} className="py-3 px-4 font-mono tabular-nums">
                        <span>{r.nutritionPerServing.fat} g</span>
                        {idx > 0 && baseline && (
                          <span className="block text-[11px] text-[#73604E]">
                            {formatDelta(r.nutritionPerServing.fat, baseline.nutritionPerServing.fat, ' g')}
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pl-5 pr-3 font-medium text-[#57483B]">Fibre / serv</td>
                    {compared.map((r, idx) => (
                      <td key={r.id} className="py-3 px-4 font-mono tabular-nums">
                        <span>{r.nutritionPerServing.fibre} g</span>
                        {idx > 0 && baseline && (
                          <span className="block text-[11px] text-[#73604E]">
                            {formatDelta(r.nutritionPerServing.fibre, baseline.nutritionPerServing.fibre, ' g')}
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pl-5 pr-3 font-medium text-[#57483B]">Est. Cost / serv</td>
                    {compared.map((r) => (
                      <td key={r.id} className="py-3 px-4 font-mono tabular-nums text-[#57483B]">
                        ${r.estimatedCostPerServingUsd.toFixed(2)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pl-5 pr-3 font-medium text-[#57483B]">Validation Status</td>
                    {compared.map((r) => (
                      <td
                        key={r.id}
                        className={`py-3 px-4 text-xs font-medium ${
                          r.validationStatus === 'Validated'
                            ? 'text-[#2B4A34]'
                            : r.validationStatus === 'Review Variance'
                            ? 'text-[#B85D3E]'
                            : 'text-[#9A7742]'
                        }`}
                      >
                        {r.validationStatus}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </SectionCard>
        </>
      )}
    </div>
  );
}
