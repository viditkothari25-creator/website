import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { MilletVariety, Recipe } from '../../types/domain';
import {
  DemonstrationNotice,
  FieldLabel,
  PageHeader,
  SectionCard,
  SegmentedControl,
  inputClassName,
} from '../ui/Primitives';

const WHEAT_REFERENCE = {
  calories: 340,
  protein: 13.2,
  carbohydrates: 72.0,
  fat: 2.5,
  fibre: 10.7,
  ironMg: 3.6,
  calciumMg: 34,
};

export function NutritionalAnalysisView({
  recipes,
  millets,
  showWarnings,
}: {
  recipes: Recipe[];
  millets: MilletVariety[];
  showWarnings: boolean;
}) {
  const [chartMode, setChartMode] = useState<'recipes' | 'millets'>('recipes');
  const [blendMilletId, setBlendMilletId] = useState<string>(millets[0]?.id ?? 'millet-pearl');
  const [blendPct, setBlendPct] = useState<number>(65);
  const [blendTotalGrams, setBlendTotalGrams] = useState<number>(250);

  const selectedMillet = millets.find((m) => m.id === blendMilletId) ?? millets[0];

  const recipeBarData = useMemo(
    () =>
      recipes.map((r) => ({
        name: r.name.length > 20 ? `${r.name.slice(0, 18)}…` : r.name,
        Protein: r.nutritionPerServing.protein,
        Carbs: r.nutritionPerServing.carbohydrates,
        Fat: r.nutritionPerServing.fat,
        Fibre: r.nutritionPerServing.fibre,
      })),
    [recipes]
  );

  const milletBarData = useMemo(
    () =>
      millets.map((m) => ({
        name: m.name.replace(' millet', ''),
        Protein: m.nutritionPer100g.protein,
        Fat: m.nutritionPer100g.fat,
        Fibre: m.nutritionPer100g.fibre,
      })),
    [millets]
  );

  // Live blend nutrition estimate vs 100% whole wheat
  const blendCalc = useMemo(() => {
    const mRatio = blendPct / 100;
    const wRatio = 1 - mRatio;
    const calcPer100 = {
      calories: Math.round(selectedMillet.nutritionPer100g.calories * mRatio + WHEAT_REFERENCE.calories * wRatio),
      protein: Number((selectedMillet.nutritionPer100g.protein * mRatio + WHEAT_REFERENCE.protein * wRatio).toFixed(1)),
      carbs: Number((selectedMillet.nutritionPer100g.carbohydrates * mRatio + WHEAT_REFERENCE.carbohydrates * wRatio).toFixed(1)),
      fat: Number((selectedMillet.nutritionPer100g.fat * mRatio + WHEAT_REFERENCE.fat * wRatio).toFixed(1)),
      fibre: Number((selectedMillet.nutritionPer100g.fibre * mRatio + WHEAT_REFERENCE.fibre * wRatio).toFixed(1)),
      calcium: Math.round((selectedMillet.nutritionPer100g.calciumMg ?? 30) * mRatio + WHEAT_REFERENCE.calciumMg * wRatio),
      iron: Number(((selectedMillet.nutritionPer100g.ironMg ?? 3.5) * mRatio + WHEAT_REFERENCE.ironMg * wRatio).toFixed(1)),
    };
    const milletG = Number(((blendTotalGrams * blendPct) / 100).toFixed(1));
    const wheatG = Number((blendTotalGrams - milletG).toFixed(1));
    return { calcPer100, milletG, wheatG };
  }, [selectedMillet, blendPct, blendTotalGrams]);

  const radarData = [
    {
      metric: 'Protein',
      Blend: Math.min(100, Math.round((blendCalc.calcPer100.protein / 15) * 100)),
      Wheat: Math.min(100, Math.round((WHEAT_REFERENCE.protein / 15) * 100)),
    },
    {
      metric: 'Fibre',
      Blend: Math.min(100, Math.round((blendCalc.calcPer100.fibre / 12) * 100)),
      Wheat: Math.min(100, Math.round((WHEAT_REFERENCE.fibre / 12) * 100)),
    },
    {
      metric: 'Iron',
      Blend: Math.min(100, Math.round((blendCalc.calcPer100.iron / 10) * 100)),
      Wheat: Math.min(100, Math.round((WHEAT_REFERENCE.ironMg / 10) * 100)),
    },
    {
      metric: 'Calcium',
      Blend: Math.min(100, Math.round((blendCalc.calcPer100.calcium / 220) * 100)),
      Wheat: Math.min(100, Math.round((WHEAT_REFERENCE.calciumMg / 220) * 100)),
    },
    {
      metric: 'Lipids',
      Blend: Math.min(100, Math.round((blendCalc.calcPer100.fat / 8) * 100)),
      Wheat: Math.min(100, Math.round((WHEAT_REFERENCE.fat / 8) * 100)),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nutritional Analysis"
        subtitle="Compare macronutrient profiles across saved formulations and simulate flour-blend ratios interactively against whole wheat baseline values."
        actions={
          <SegmentedControl
            value={chartMode}
            onChange={setChartMode}
            options={[
              { value: 'recipes', label: 'Saved Recipes' },
              { value: 'millets', label: 'Raw Millet Flours' },
            ]}
          />
        }
      />

      {showWarnings && (
        <DemonstrationNotice
          compact
          message="All nutritional comparisons and flour-blend simulations use illustrative demonstration estimates per serving or per 100 g. Figures are not scientifically validated laboratory analyses."
        />
      )}

      {/* Primary Comparison Chart */}
      <SectionCard
        title={
          chartMode === 'recipes'
            ? 'Macronutrient Profile Across Saved Formulations (g / serving)'
            : 'Protein, Fat & Dietary Fibre Across Millet Varieties (g / 100 g)'
        }
        description="Hover any bar cluster to inspect individual gram estimates."
      >
        <div className="h-[310px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartMode === 'recipes' ? recipeBarData : milletBarData}
              margin={{ top: 10, right: 16, left: -10, bottom: 16 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E8D9BF" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: '#73604E', fontSize: 12 }}
                axisLine={{ stroke: '#D8C6A5' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#73604E', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                unit="g"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFDF8',
                  borderColor: '#D8C6A5',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="Protein" fill="#2B4A34" radius={[4, 4, 0, 0]} maxBarSize={26} />
              {chartMode === 'recipes' && (
                <Bar dataKey="Carbs" fill="#7B967F" radius={[4, 4, 0, 0]} maxBarSize={26} />
              )}
              <Bar dataKey="Fat" fill="#9A7742" radius={[4, 4, 0, 0]} maxBarSize={26} />
              <Bar dataKey="Fibre" fill="#B85D3E" radius={[4, 4, 0, 0]} maxBarSize={26} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </SectionCard>

      {/* Interactive Flour-Blend Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <SectionCard
          title="Interactive Flour-Blend Simulator"
          description="Preview theoretical dry-flour blend nutrition against 100% whole wheat flour."
          className="lg:col-span-6"
        >
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel htmlFor="sim-millet">Millet Variety</FieldLabel>
                <select
                  id="sim-millet"
                  value={blendMilletId}
                  onChange={(e) => setBlendMilletId(e.target.value)}
                  className={inputClassName}
                >
                  {millets.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.commonAlias})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <FieldLabel htmlFor="sim-total" hint="g">
                  Total Flour Weight
                </FieldLabel>
                <input
                  id="sim-total"
                  type="number"
                  min={50}
                  max={5000}
                  step={10}
                  value={blendTotalGrams}
                  onChange={(e) => setBlendTotalGrams(Math.max(50, Number(e.target.value) || 250))}
                  className={`${inputClassName} font-mono tabular-nums`}
                />
              </div>
            </div>

            <div className="p-4 rounded-lg bg-[#F2E8D5] border border-[#E8D9BF] space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="sim-pct" className="font-medium text-[#3E332A]">
                  {selectedMillet.name} Incorporation
                </label>
                <span className="font-mono tabular-nums text-base font-semibold text-[#2B4A34]">
                  {blendPct}%
                </span>
              </div>
              <input
                id="sim-pct"
                type="range"
                min={0}
                max={100}
                step={5}
                value={blendPct}
                onChange={(e) => setBlendPct(Number(e.target.value))}
                className="millet-slider"
              />
              <div className="flex justify-between text-xs font-mono tabular-nums text-[#57483B] pt-1">
                <span>{selectedMillet.name}: {blendCalc.milletG} g</span>
                <span>Whole wheat: {blendCalc.wheatG} g</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-lg bg-[#FBF6EC] border border-[#E8D9BF]">
                <p className="text-[11px] text-[#73604E]">Energy / 100 g</p>
                <p className="font-mono tabular-nums text-lg font-semibold text-[#2B4A34]">
                  {blendCalc.calcPer100.calories} kcal
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[#FBF6EC] border border-[#E8D9BF]">
                <p className="text-[11px] text-[#73604E]">Protein / 100 g</p>
                <p className="font-mono tabular-nums text-lg font-semibold text-[#2B4A34]">
                  {blendCalc.calcPer100.protein} g
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[#FBF6EC] border border-[#E8D9BF]">
                <p className="text-[11px] text-[#73604E]">Fibre / 100 g</p>
                <p className="font-mono tabular-nums text-lg font-semibold text-[#2B4A34]">
                  {blendCalc.calcPer100.fibre} g
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[#FBF6EC] border border-[#E8D9BF]">
                <p className="text-[11px] text-[#73604E]">Carbs / 100 g</p>
                <p className="font-mono tabular-nums text-lg font-semibold text-[#3E332A]">
                  {blendCalc.calcPer100.carbs} g
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[#FBF6EC] border border-[#E8D9BF]">
                <p className="text-[11px] text-[#73604E]">Calcium / 100 g</p>
                <p className="font-mono tabular-nums text-lg font-semibold text-[#3E332A]">
                  {blendCalc.calcPer100.calcium} mg
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[#FBF6EC] border border-[#E8D9BF]">
                <p className="text-[11px] text-[#73604E]">Iron / 100 g</p>
                <p className="font-mono tabular-nums text-lg font-semibold text-[#3E332A]">
                  {blendCalc.calcPer100.iron} mg
                </p>
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Normalized Profile: Blend vs. Whole Wheat"
          description="Relative index (0–100) comparing dry flour composition"
          className="lg:col-span-6"
        >
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#D8C6A5" />
                <PolarAngleAxis dataKey="metric" tick={{ fill: '#57483B', fontSize: 12 }} />
                <PolarRadiusAxis domain={[0, 100]} tick={{ fill: '#8D7966', fontSize: 10 }} />
                <Radar
                  name={`${blendPct}% ${selectedMillet.name}`}
                  dataKey="Blend"
                  stroke="#2B4A34"
                  fill="#2B4A34"
                  fillOpacity={0.28}
                />
                <Radar
                  name="100% Whole Wheat"
                  dataKey="Wheat"
                  stroke="#9A7742"
                  fill="#9A7742"
                  fillOpacity={0.18}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFDF8',
                    borderColor: '#D8C6A5',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
