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
import { Plus } from 'lucide-react';
import { LabResult, Recipe, SensoryEvaluation } from '../../types/domain';
import {
  DemonstrationNotice,
  FieldLabel,
  Modal,
  PageHeader,
  SectionCard,
  SegmentedControl,
  inputClassName,
  primaryButtonClass,
  secondaryButtonClass,
} from '../ui/Primitives';

const HEDONIC_LABELS: Record<number, string> = {
  1: 'Dislike extremely',
  2: 'Dislike very much',
  3: 'Dislike moderately',
  4: 'Dislike slightly',
  5: 'Neither like nor dislike',
  6: 'Like slightly',
  7: 'Like moderately',
  8: 'Like very much',
  9: 'Like extremely',
};

export function ProductValidationView({
  recipes,
  sensoryEvaluations,
  labResults,
  showWarnings,
  onAddSensory,
  onAddLabResult,
}: {
  recipes: Recipe[];
  sensoryEvaluations: SensoryEvaluation[];
  labResults: LabResult[];
  showWarnings: boolean;
  onAddSensory: (ev: SensoryEvaluation) => void;
  onAddLabResult: (lab: LabResult) => void;
}) {
  const [tab, setTab] = useState<'sensory' | 'lab'>('sensory');
  const [selectedSensoryRecipeId, setSelectedSensoryRecipeId] = useState<string>(recipes[0]?.id ?? 'MLT-MUF-001');
  const [selectedLabId, setSelectedLabId] = useState<string>(labResults[0]?.id ?? '');

  // Sensory form state
  const [senRecipeId, setSenRecipeId] = useState(recipes[0]?.id ?? 'MLT-MUF-001');
  const [panelistCode, setPanelistCode] = useState('P-121');
  const [appearance, setAppearance] = useState(8);
  const [aroma, setAroma] = useState(7);
  const [flavor, setFlavor] = useState(8);
  const [texture, setTexture] = useState(7);
  const [moistness, setMoistness] = useState(8);
  const [overall, setOverall] = useState(8);
  const [senNotes, setSenNotes] = useState('');

  // Lab recording modal state
  const [labModalOpen, setLabModalOpen] = useState(false);
  const [labRecipeId, setLabRecipeId] = useState(recipes[0]?.id ?? 'MLT-MUF-001');
  const [batchCode, setBatchCode] = useState('B-26-1218-F');
  const [moisturePct, setMoisturePct] = useState(28.5);
  const [ashPct, setAshPct] = useState(1.8);
  const [actualCal, setActualCal] = useState(238);
  const [actualPro, setActualPro] = useState(9.9);
  const [actualCarb, setActualCarb] = useState(30.6);
  const [actualFat, setActualFat] = useState(8.9);
  const [actualFib, setActualFib] = useState(2.6);
  const [analystNotes, setAnalystNotes] = useState('');

  const sensoryRadarData = useMemo(() => {
    const items = sensoryEvaluations.filter((s) => s.recipeId === selectedSensoryRecipeId);
    if (!items.length) return [];
    const avg = (fn: (s: SensoryEvaluation) => number) =>
      Number((items.reduce((acc, s) => acc + fn(s), 0) / items.length).toFixed(1));
    return [
      { attribute: 'Appearance', score: avg((s) => s.appearance) },
      { attribute: 'Aroma', score: avg((s) => s.aroma) },
      { attribute: 'Flavor', score: avg((s) => s.flavor) },
      { attribute: 'Texture', score: avg((s) => s.texture) },
      { attribute: 'Moistness', score: avg((s) => s.moistness) },
      { attribute: 'Overall', score: avg((s) => s.overallAcceptability) },
    ];
  }, [sensoryEvaluations, selectedSensoryRecipeId]);

  const handleSaveSensory = (e: React.FormEvent) => {
    e.preventDefault();
    const rec = recipes.find((r) => r.id === senRecipeId) ?? recipes[0];
    onAddSensory({
      id: `SEN-${Date.now().toString().slice(-4)}`,
      recipeId: rec.id,
      recipeName: rec.name,
      panelistCode: panelistCode.trim() || 'P-NEW',
      sessionDate: new Date().toISOString().slice(0, 10),
      appearance,
      aroma,
      flavor,
      texture,
      moistness,
      overallAcceptability: overall,
      notes: senNotes.trim() || 'Panelist evaluation recorded via demo workspace.',
    });
    setSelectedSensoryRecipeId(rec.id);
    setSenNotes('');
    setPanelistCode(`P-${122 + sensoryEvaluations.length}`);
  };

  const selectedLab = labResults.find((l) => l.id === selectedLabId) ?? labResults[0];

  const predictedVsActualData = useMemo(() => {
    if (!selectedLab) return [];
    return [
      { metric: 'Calories (÷10)', Predicted: Number((selectedLab.predicted.calories / 10).toFixed(1)), Actual: selectedLab.actual ? Number((selectedLab.actual.calories / 10).toFixed(1)) : 0 },
      { metric: 'Protein (g)', Predicted: selectedLab.predicted.protein, Actual: selectedLab.actual?.protein ?? 0 },
      { metric: 'Carbs (g)', Predicted: selectedLab.predicted.carbohydrates, Actual: selectedLab.actual?.carbohydrates ?? 0 },
      { metric: 'Fat (g)', Predicted: selectedLab.predicted.fat, Actual: selectedLab.actual?.fat ?? 0 },
      { metric: 'Fibre (g)', Predicted: selectedLab.predicted.fibre, Actual: selectedLab.actual?.fibre ?? 0 },
    ];
  }, [selectedLab]);

  const openLabModal = () => {
    const target = recipes.find((r) => r.id === labRecipeId) ?? recipes[0];
    setActualCal(target.nutritionPerServing.calories);
    setActualPro(target.nutritionPerServing.protein);
    setActualCarb(target.nutritionPerServing.carbohydrates);
    setActualFat(target.nutritionPerServing.fat);
    setActualFib(target.nutritionPerServing.fibre);
    setLabModalOpen(true);
  };

  const handleSaveLab = (e: React.FormEvent) => {
    e.preventDefault();
    const rec = recipes.find((r) => r.id === labRecipeId) ?? recipes[0];
    const pred = rec.nutritionPerServing;
    const maxVarPct = Math.max(
      Math.abs((actualPro - pred.protein) / Math.max(0.1, pred.protein)),
      Math.abs((actualFib - pred.fibre) / Math.max(0.1, pred.fibre)),
      Math.abs((actualCal - pred.calories) / Math.max(1, pred.calories))
    );
    const status: LabResult['status'] = maxVarPct > 0.08 ? 'Review Variance' : 'Validated';
    const created: LabResult = {
      id: `LAB-${Date.now().toString().slice(-3)}`,
      recipeId: rec.id,
      recipeName: rec.name,
      batchCode: batchCode.trim() || `B-${Date.now().toString().slice(-4)}`,
      testedDate: new Date().toISOString().slice(0, 10),
      labName: 'Cereal Quality Demo Lab',
      methodSummary: 'User-entered proximate demo assay',
      status,
      moisturePct,
      ashPct,
      predicted: { ...pred },
      actual: {
        calories: actualCal,
        protein: actualPro,
        carbohydrates: actualCarb,
        fat: actualFat,
        fibre: actualFib,
      },
      analystNotes: analystNotes.trim() || 'Recorded via Product Validation module.',
    };
    onAddLabResult(created);
    setSelectedLabId(created.id);
    setLabModalOpen(false);
    setAnalystNotes('');
  };

  const hedonicSliders = [
    { label: 'Appearance', value: appearance, set: setAppearance },
    { label: 'Aroma', value: aroma, set: setAroma },
    { label: 'Flavor', value: flavor, set: setFlavor },
    { label: 'Texture / Crumb', value: texture, set: setTexture },
    { label: 'Moistness', value: moistness, set: setMoistness },
    { label: 'Overall Acceptability', value: overall, set: setOverall },
  ];

  const calcDeltaPct = (pred: number, act: number | undefined) => {
    if (act === undefined || pred === 0) return '—';
    const d = ((act - pred) / pred) * 100;
    return `${d > 0 ? '+' : ''}${d.toFixed(1)}%`;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Product Validation"
        subtitle="Record 1–9 hedonic sensory evaluations and compare estimated formulation nutrition against laboratory proximate measurements."
        actions={
          <>
            <SegmentedControl
              value={tab}
              onChange={setTab}
              options={[
                { value: 'sensory', label: 'Sensory Evaluation (1–9)' },
                { value: 'lab', label: 'Lab Results & Variance' },
              ]}
            />
            {tab === 'lab' && (
              <button type="button" onClick={openLabModal} className={primaryButtonClass}>
                <Plus className="w-4 h-4" aria-hidden="true" />
                Record Lab Assay
              </button>
            )}
          </>
        }
      />

      {showWarnings && (
        <DemonstrationNotice
          compact
          message="All laboratory assay records and sensory scores shown here are illustrative demonstration data for workflow testing and are not scientifically validated findings."
        />
      )}

      {tab === 'sensory' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* 1-9 Hedonic Entry Form */}
            <SectionCard
              title="Log 1–9 Hedonic Scale Evaluation"
              description="1 = Dislike extremely · 5 = Neutral · 9 = Like extremely"
              className="lg:col-span-6"
            >
              <form onSubmit={handleSaveSensory} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <FieldLabel htmlFor="sen-recipe">Formulation</FieldLabel>
                    <select
                      id="sen-recipe"
                      value={senRecipeId}
                      onChange={(e) => setSenRecipeId(e.target.value)}
                      className={inputClassName}
                    >
                      {recipes.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <FieldLabel htmlFor="sen-code">Panelist Code</FieldLabel>
                    <input
                      id="sen-code"
                      type="text"
                      value={panelistCode}
                      onChange={(e) => setPanelistCode(e.target.value)}
                      className={`${inputClassName} font-mono`}
                    />
                  </div>
                </div>

                <div className="space-y-3 pt-1">
                  {hedonicSliders.map((item) => (
                    <div key={item.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#3E332A]">{item.label}</span>
                        <span className="font-mono tabular-nums text-[#2B4A34]">
                          <strong>{item.value}</strong>/9{' '}
                          <span className="font-sans text-[#73604E]">· {HEDONIC_LABELS[item.value]}</span>
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={9}
                        step={1}
                        value={item.value}
                        onChange={(e) => item.set(Number(e.target.value))}
                        className="millet-slider"
                      />
                    </div>
                  ))}
                </div>

                <div>
                  <FieldLabel htmlFor="sen-notes">Panelist Tasting Notes</FieldLabel>
                  <textarea
                    id="sen-notes"
                    rows={2}
                    value={senNotes}
                    onChange={(e) => setSenNotes(e.target.value)}
                    placeholder="Crumb resilience, crust color, grain finish..."
                    className={inputClassName}
                  />
                </div>

                <button type="submit" className={`${primaryButtonClass} w-full`}>
                  Save Sensory Evaluation
                </button>
              </form>
            </SectionCard>

            {/* Sensory Radar */}
            <SectionCard
              title="Sensory Profile Radar"
              description="Mean hedonic attributes for selected formulation"
              className="lg:col-span-6"
              headerRight={
                <select
                  value={selectedSensoryRecipeId}
                  onChange={(e) => setSelectedSensoryRecipeId(e.target.value)}
                  aria-label="Choose recipe for radar chart"
                  className="px-2.5 py-1.5 text-xs bg-[#FFFDF8] border border-[#D8C6A5] rounded-lg text-[#3E332A]"
                >
                  {recipes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              }
            >
              {sensoryRadarData.length === 0 ? (
                <div className="py-20 text-center text-xs text-[#73604E]">
                  No sensory evaluations recorded for this formulation yet. Submit the form on the left to populate the profile.
                </div>
              ) : (
                <div className="h-[320px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={sensoryRadarData}>
                      <PolarGrid stroke="#D8C6A5" />
                      <PolarAngleAxis dataKey="attribute" tick={{ fill: '#57483B', fontSize: 12 }} />
                      <PolarRadiusAxis domain={[0, 9]} tickCount={5} tick={{ fill: '#8D7966', fontSize: 10 }} />
                      <Radar
                        name="Mean Hedonic Score"
                        dataKey="score"
                        stroke="#2B4A34"
                        fill="#2B4A34"
                        fillOpacity={0.3}
                      />
                      <Tooltip
                        formatter={(v) => [`${v} / 9`, 'Mean Score']}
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
              )}
            </SectionCard>
          </div>

          {/* Sensory Log Table */}
          <SectionCard title="Recorded Sensory Sessions" noPadding>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E8D9BF] text-[11px] font-medium text-[#73604E]">
                    <th className="py-3 pl-5 pr-3">Formulation</th>
                    <th className="py-3 px-3">Panelist</th>
                    <th className="py-3 px-3 text-right">Appear.</th>
                    <th className="py-3 px-3 text-right">Aroma</th>
                    <th className="py-3 px-3 text-right">Flavor</th>
                    <th className="py-3 px-3 text-right">Texture</th>
                    <th className="py-3 px-3 text-right">Moist.</th>
                    <th className="py-3 pl-3 pr-5 text-right">Overall</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8D9BF] text-[13px]">
                  {sensoryEvaluations.map((s) => (
                    <tr key={s.id} className="hover:bg-[#F2E8D5]/50">
                      <td className="py-3 pl-5 pr-3">
                        <p className="font-medium text-[#3E332A]">{s.recipeName}</p>
                        <p className="text-[11px] text-[#73604E]">{s.notes}</p>
                      </td>
                      <td className="py-3 px-3 font-mono text-xs text-[#57483B] whitespace-nowrap">
                        {s.panelistCode} · {s.sessionDate}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">{s.appearance}</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">{s.aroma}</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">{s.flavor}</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">{s.texture}</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">{s.moistness}</td>
                      <td className="py-3 pl-3 pr-5 text-right font-mono tabular-nums font-semibold text-[#2B4A34]">
                        {s.overallAcceptability} / 9
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Predicted vs Actual Comparison Chart */}
          {selectedLab && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <SectionCard
                title={`Predicted vs. Actual: ${selectedLab.recipeName}`}
                description={`Batch ${selectedLab.batchCode} · ${selectedLab.labName} · Status: ${selectedLab.status}`}
                className="lg:col-span-7"
                headerRight={
                  <select
                    value={selectedLab.id}
                    onChange={(e) => setSelectedLabId(e.target.value)}
                    aria-label="Select lab batch"
                    className="px-2.5 py-1.5 text-xs bg-[#FFFDF8] border border-[#D8C6A5] rounded-lg text-[#3E332A]"
                  >
                    {labResults.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.batchCode} · {l.recipeName}
                      </option>
                    ))}
                  </select>
                }
              >
                {!selectedLab.actual ? (
                  <div className="py-16 text-center text-xs text-[#73604E]">
                    Lab assay is marked <strong>Pending Lab</strong>. Click &ldquo;Record Lab Assay&rdquo; above to enter actual measured values.
                  </div>
                ) : (
                  <div className="h-[260px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={predictedVsActualData} margin={{ top: 10, right: 16, left: -12, bottom: 4 }}>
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
                        <Bar dataKey="Predicted" fill="#9A7742" radius={[4, 4, 0, 0]} maxBarSize={28} />
                        <Bar dataKey="Actual" fill="#2B4A34" radius={[4, 4, 0, 0]} maxBarSize={28} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </SectionCard>

              <SectionCard
                title="Variance Breakdown"
                description={`Moisture ${selectedLab.moisturePct ? `${selectedLab.moisturePct}%` : 'Pending'} · Ash ${selectedLab.ashPct ? `${selectedLab.ashPct}%` : 'Pending'}`}
                className="lg:col-span-5"
                noPadding
              >
                <table className="w-full text-left border-collapse text-[13px]">
                  <thead>
                    <tr className="border-b border-[#E8D9BF] text-[11px] font-medium text-[#73604E]">
                      <th className="py-2.5 pl-5 pr-2">Metric</th>
                      <th className="py-2.5 px-2 text-right">Predicted</th>
                      <th className="py-2.5 px-2 text-right">Actual</th>
                      <th className="py-2.5 pl-2 pr-5 text-right">Variance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8D9BF] font-mono tabular-nums">
                    {[
                      { k: 'Calories', p: selectedLab.predicted.calories, a: selectedLab.actual?.calories, u: ' kcal' },
                      { k: 'Protein', p: selectedLab.predicted.protein, a: selectedLab.actual?.protein, u: ' g' },
                      { k: 'Carbs', p: selectedLab.predicted.carbohydrates, a: selectedLab.actual?.carbohydrates, u: ' g' },
                      { k: 'Fat', p: selectedLab.predicted.fat, a: selectedLab.actual?.fat, u: ' g' },
                      { k: 'Fibre', p: selectedLab.predicted.fibre, a: selectedLab.actual?.fibre, u: ' g' },
                    ].map((row) => (
                      <tr key={row.k}>
                        <td className="py-3 pl-5 pr-2 font-sans text-[#3E332A]">{row.k}</td>
                        <td className="py-3 px-2 text-right text-[#73604E]">
                          {row.p}{row.u}
                        </td>
                        <td className="py-3 px-2 text-right font-semibold text-[#2B4A34]">
                          {row.a !== undefined ? `${row.a}${row.u}` : '—'}
                        </td>
                        <td className="py-3 pl-2 pr-5 text-right text-xs text-[#57483B]">
                          {calcDeltaPct(row.p, row.a)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="px-5 py-3 text-xs text-[#73604E] border-t border-[#E8D9BF] leading-relaxed">
                  {selectedLab.analystNotes}
                </p>
              </SectionCard>
            </div>
          )}

          {/* Lab Results Table */}
          <SectionCard title="All Laboratory Batches" noPadding>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E8D9BF] text-[11px] font-medium text-[#73604E]">
                    <th className="py-3 pl-5 pr-3">Batch / Recipe</th>
                    <th className="py-3 px-3">Date</th>
                    <th className="py-3 px-3 text-right">Pred kcal</th>
                    <th className="py-3 px-3 text-right">Actual kcal</th>
                    <th className="py-3 px-3 text-right">Pred Protein</th>
                    <th className="py-3 px-3 text-right">Actual Protein</th>
                    <th className="py-3 pl-3 pr-5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8D9BF] text-[13px]">
                  {labResults.map((l) => (
                    <tr
                      key={l.id}
                      onClick={() => setSelectedLabId(l.id)}
                      className={`cursor-pointer transition-colors ${
                        selectedLab?.id === l.id ? 'bg-[#E5ECE4]/60' : 'hover:bg-[#F2E8D5]/50'
                      }`}
                    >
                      <td className="py-3 pl-5 pr-3">
                        <p className="font-medium text-[#3E332A]">{l.recipeName}</p>
                        <p className="text-[11px] font-mono text-[#73604E]">{l.batchCode} · {l.id}</p>
                      </td>
                      <td className="py-3 px-3 font-mono text-xs text-[#57483B]">{l.testedDate}</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">{l.predicted.calories}</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums font-medium text-[#2B4A34]">
                        {l.actual ? l.actual.calories : '—'}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">{l.predicted.protein} g</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums font-medium text-[#2B4A34]">
                        {l.actual ? `${l.actual.protein} g` : '—'}
                      </td>
                      <td className="py-3 pl-3 pr-5">
                        <span
                          className={`text-xs font-medium ${
                            l.status === 'Validated'
                              ? 'text-[#2B4A34]'
                              : l.status === 'Review Variance'
                              ? 'text-[#B85D3E]'
                              : 'text-[#9A7742]'
                          }`}
                        >
                          {l.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </div>
      )}

      {/* Record Lab Assay Modal */}
      <Modal
        open={labModalOpen}
        title="Record Laboratory Proximate Assay"
        subtitle="Enter illustrative measured values to calculate predicted-versus-actual variance."
        onClose={() => setLabModalOpen(false)}
      >
        <form onSubmit={handleSaveLab} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <FieldLabel htmlFor="lab-recipe">Formulation</FieldLabel>
              <select
                id="lab-recipe"
                value={labRecipeId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setLabRecipeId(nextId);
                  const found = recipes.find((r) => r.id === nextId);
                  if (found) {
                    setActualCal(found.nutritionPerServing.calories);
                    setActualPro(found.nutritionPerServing.protein);
                    setActualCarb(found.nutritionPerServing.carbohydrates);
                    setActualFat(found.nutritionPerServing.fat);
                    setActualFib(found.nutritionPerServing.fibre);
                  }
                }}
                className={inputClassName}
              >
                {recipes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <FieldLabel htmlFor="lab-batch">Batch Code</FieldLabel>
              <input id="lab-batch" type="text" value={batchCode} onChange={(e) => setBatchCode(e.target.value)} className={`${inputClassName} font-mono`} />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <FieldLabel htmlFor="lab-cal">Actual kcal</FieldLabel>
              <input id="lab-cal" type="number" value={actualCal} onChange={(e) => setActualCal(Number(e.target.value))} className={`${inputClassName} font-mono tabular-nums`} />
            </div>
            <div>
              <FieldLabel htmlFor="lab-pro">Actual Protein (g)</FieldLabel>
              <input id="lab-pro" type="number" step="0.1" value={actualPro} onChange={(e) => setActualPro(Number(e.target.value))} className={`${inputClassName} font-mono tabular-nums`} />
            </div>
            <div>
              <FieldLabel htmlFor="lab-carb">Actual Carbs (g)</FieldLabel>
              <input id="lab-carb" type="number" step="0.1" value={actualCarb} onChange={(e) => setActualCarb(Number(e.target.value))} className={`${inputClassName} font-mono tabular-nums`} />
            </div>
            <div>
              <FieldLabel htmlFor="lab-fat">Actual Fat (g)</FieldLabel>
              <input id="lab-fat" type="number" step="0.1" value={actualFat} onChange={(e) => setActualFat(Number(e.target.value))} className={`${inputClassName} font-mono tabular-nums`} />
            </div>
            <div>
              <FieldLabel htmlFor="lab-fib">Actual Fibre (g)</FieldLabel>
              <input id="lab-fib" type="number" step="0.1" value={actualFib} onChange={(e) => setActualFib(Number(e.target.value))} className={`${inputClassName} font-mono tabular-nums`} />
            </div>
            <div>
              <FieldLabel htmlFor="lab-moi">Moisture (%)</FieldLabel>
              <input id="lab-moi" type="number" step="0.1" value={moisturePct} onChange={(e) => setMoisturePct(Number(e.target.value))} className={`${inputClassName} font-mono tabular-nums`} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <FieldLabel htmlFor="lab-ash">Ash Content (%)</FieldLabel>
              <input id="lab-ash" type="number" step="0.1" value={ashPct} onChange={(e) => setAshPct(Number(e.target.value))} className={`${inputClassName} font-mono tabular-nums`} />
            </div>
            <div>
              <FieldLabel htmlFor="lab-notes">Analyst Notes</FieldLabel>
              <input id="lab-notes" type="text" value={analystNotes} onChange={(e) => setAnalystNotes(e.target.value)} placeholder="Instrument or sample notes" className={inputClassName} />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setLabModalOpen(false)} className={secondaryButtonClass}>
              Cancel
            </button>
            <button type="submit" className={primaryButtonClass}>
              Save Assay Record
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
