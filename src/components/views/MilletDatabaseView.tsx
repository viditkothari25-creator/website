import React, { useState } from 'react';
import { Edit3, Plus } from 'lucide-react';
import { MilletVariety } from '../../types/domain';
import {
  DemonstrationNotice,
  FieldLabel,
  Modal,
  PageHeader,
  SafeImage,
  SectionCard,
  SegmentedControl,
  inputClassName,
  primaryButtonClass,
  secondaryButtonClass,
} from '../ui/Primitives';

const EMPTY_MILLET: Omit<MilletVariety, 'id'> = {
  name: '',
  commonAlias: '',
  botanicalName: '',
  originRegion: '',
  grainColor: '',
  recommendedMaxIncorporationPct: 55,
  waterAbsorptionPct: 68,
  glutenFree: true,
  flavorProfile: '',
  bakingNotes: '',
  accentColor: '#2B4A34',
  nutritionPer100g: {
    calories: 350,
    protein: 10,
    carbohydrates: 68,
    fat: 3.5,
    fibre: 8,
    ironMg: 4.0,
    calciumMg: 35,
  },
};

export function MilletDatabaseView({
  millets,
  showWarnings,
  onAdd,
  onUpdate,
  onUseInGenerator,
}: {
  millets: MilletVariety[];
  showWarnings: boolean;
  onAdd: (millet: MilletVariety) => void;
  onUpdate: (millet: MilletVariety) => void;
  onUseInGenerator: (milletId: string) => void;
}) {
  const [viewMode, setViewMode] = useState<'cards' | 'matrix'>('cards');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<MilletVariety, 'id'>>(EMPTY_MILLET);

  const openAdd = () => {
    setEditingId(null);
    setForm(structuredClone(EMPTY_MILLET));
    setModalOpen(true);
  };

  const openEdit = (m: MilletVariety) => {
    setEditingId(m.id);
    setForm({
      name: m.name,
      commonAlias: m.commonAlias,
      botanicalName: m.botanicalName,
      originRegion: m.originRegion,
      grainColor: m.grainColor,
      recommendedMaxIncorporationPct: m.recommendedMaxIncorporationPct,
      waterAbsorptionPct: m.waterAbsorptionPct,
      glutenFree: m.glutenFree,
      flavorProfile: m.flavorProfile,
      bakingNotes: m.bakingNotes,
      imageUrl: m.imageUrl,
      accentColor: m.accentColor,
      nutritionPer100g: { ...m.nutritionPer100g },
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editingId) {
      onUpdate({ ...form, id: editingId });
    } else {
      onAdd({ ...form, id: `millet-${Date.now()}` });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Millet Database"
        subtitle="Botanical grain catalog detailing water absorption characteristics, recommended maximum incorporation, mineral highlights, and baking behavior."
        actions={
          <>
            <SegmentedControl
              value={viewMode}
              onChange={setViewMode}
              options={[
                { value: 'cards', label: 'Specimen Cards' },
                { value: 'matrix', label: 'Comparison Matrix' },
              ]}
            />
            <button type="button" onClick={openAdd} className={primaryButtonClass}>
              <Plus className="w-4 h-4" aria-hidden="true" />
              Add Variety
            </button>
          </>
        }
      />

      {showWarnings && (
        <DemonstrationNotice
          compact
          message="Per-100 g nutritional values and hydration percentages are illustrative demonstration figures gathered for prototyping and are not scientifically validated assays."
        />
      )}

      {viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {millets.map((m) => (
            <article
              key={m.id}
              className="bg-[#FFFDF8] border border-[#D8C6A5] rounded-xl overflow-hidden flex flex-col"
            >
              <div className="h-44 bg-[#E8D9BF] relative overflow-hidden">
                <SafeImage
                  src={m.imageUrl}
                  alt={`${m.name} (${m.commonAlias}) grain specimen`}
                  fallbackTitle={`${m.name} · ${m.commonAlias}`}
                  accentColor={m.accentColor}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="text-xs text-[#73604E] flex items-center gap-2">
                    <span>{m.commonAlias}</span>
                    <span aria-hidden="true">·</span>
                    <span className="italic">{m.botanicalName}</span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-[#3E332A]">
                    {m.name}
                  </h3>
                  <p className="text-xs text-[#57483B] leading-relaxed">{m.bakingNotes}</p>
                </div>

                <div className="space-y-3">
                  <div className="grid grid-cols-4 gap-2 py-3 border-y border-[#E8D9BF] text-center">
                    <div>
                      <p className="text-[10px] text-[#73604E]">Protein</p>
                      <p className="font-mono tabular-nums text-xs font-semibold text-[#2B4A34] mt-0.5">
                        {m.nutritionPer100g.protein}g
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#73604E]">Fibre</p>
                      <p className="font-mono tabular-nums text-xs font-semibold text-[#2B4A34] mt-0.5">
                        {m.nutritionPer100g.fibre}g
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#73604E]">Max Incorp.</p>
                      <p className="font-mono tabular-nums text-xs font-semibold text-[#2B4A34] mt-0.5">
                        {m.recommendedMaxIncorporationPct}%
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#73604E]">Hydration</p>
                      <p className="font-mono tabular-nums text-xs font-semibold text-[#2B4A34] mt-0.5">
                        {m.waterAbsorptionPct}%
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(m)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#73604E] hover:text-[#2B4A34] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onUseInGenerator(m.id)}
                      className={secondaryButtonClass}
                    >
                      Formulate with {m.name.split(' ')[0]}
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <SectionCard title="Millet Nutritional & Functional Matrix (per 100 g)" noPadding>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E8D9BF] text-[11px] font-medium text-[#73604E]">
                  <th className="py-3 pl-5 pr-3">Variety</th>
                  <th className="py-3 px-3 text-right">kcal</th>
                  <th className="py-3 px-3 text-right">Protein</th>
                  <th className="py-3 px-3 text-right">Carbs</th>
                  <th className="py-3 px-3 text-right">Fat</th>
                  <th className="py-3 px-3 text-right">Fibre</th>
                  <th className="py-3 px-3 text-right">Calcium</th>
                  <th className="py-3 px-3 text-right">Iron</th>
                  <th className="py-3 px-3 text-right">Hydration</th>
                  <th className="py-3 pl-3 pr-5 text-right">Rec. Max</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8D9BF] text-[13px]">
                {millets.map((m) => (
                  <tr key={m.id} className="hover:bg-[#F2E8D5]/50 transition-colors">
                    <td className="py-3 pl-5 pr-3">
                      <p className="font-medium text-[#3E332A]">{m.name}</p>
                      <p className="text-[11px] text-[#73604E]">{m.commonAlias}</p>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">{m.nutritionPer100g.calories}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#2B4A34] font-medium">{m.nutritionPer100g.protein} g</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">{m.nutritionPer100g.carbohydrates} g</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">{m.nutritionPer100g.fat} g</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">{m.nutritionPer100g.fibre} g</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">{m.nutritionPer100g.calciumMg ?? '—'} mg</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">{m.nutritionPer100g.ironMg ?? '—'} mg</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">{m.waterAbsorptionPct}%</td>
                    <td className="py-3 pl-3 pr-5 text-right font-mono tabular-nums text-[#2B4A34] font-medium">{m.recommendedMaxIncorporationPct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}

      {/* Add/Edit Variety Modal */}
      <Modal
        open={modalOpen}
        title={editingId ? 'Edit Millet Variety' : 'Add Millet Variety'}
        subtitle="Record botanical metadata, baking characteristics, and illustrative nutritional values per 100 g."
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <FieldLabel htmlFor="mil-name">Variety Name</FieldLabel>
              <input id="mil-name" type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g., Barnyard millet" className={inputClassName} />
            </div>
            <div>
              <FieldLabel htmlFor="mil-alias">Common Alias</FieldLabel>
              <input id="mil-alias" type="text" value={form.commonAlias} onChange={(e) => setForm({ ...form, commonAlias: e.target.value })} placeholder="e.g., Sanwa / Kuthiraivali" className={inputClassName} />
            </div>
            <div>
              <FieldLabel htmlFor="mil-bot">Botanical Name</FieldLabel>
              <input id="mil-bot" type="text" value={form.botanicalName} onChange={(e) => setForm({ ...form, botanicalName: e.target.value })} placeholder="e.g., Echinochloa frumentacea" className={inputClassName} />
            </div>
            <div>
              <FieldLabel htmlFor="mil-region">Origin / Growing Region</FieldLabel>
              <input id="mil-region" type="text" value={form.originRegion} onChange={(e) => setForm({ ...form, originRegion: e.target.value })} className={inputClassName} />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <FieldLabel htmlFor="mil-pro">Protein (g)</FieldLabel>
              <input id="mil-pro" type="number" step="0.1" value={form.nutritionPer100g.protein} onChange={(e) => setForm({ ...form, nutritionPer100g: { ...form.nutritionPer100g, protein: Number(e.target.value) } })} className={`${inputClassName} font-mono tabular-nums`} />
            </div>
            <div>
              <FieldLabel htmlFor="mil-fib">Fibre (g)</FieldLabel>
              <input id="mil-fib" type="number" step="0.1" value={form.nutritionPer100g.fibre} onChange={(e) => setForm({ ...form, nutritionPer100g: { ...form.nutritionPer100g, fibre: Number(e.target.value) } })} className={`${inputClassName} font-mono tabular-nums`} />
            </div>
            <div>
              <FieldLabel htmlFor="mil-max">Rec. Max %</FieldLabel>
              <input id="mil-max" type="number" min={5} max={100} value={form.recommendedMaxIncorporationPct} onChange={(e) => setForm({ ...form, recommendedMaxIncorporationPct: Number(e.target.value) })} className={`${inputClassName} font-mono tabular-nums`} />
            </div>
            <div>
              <FieldLabel htmlFor="mil-hyd">Hydration %</FieldLabel>
              <input id="mil-hyd" type="number" min={30} max={120} value={form.waterAbsorptionPct} onChange={(e) => setForm({ ...form, waterAbsorptionPct: Number(e.target.value) })} className={`${inputClassName} font-mono tabular-nums`} />
            </div>
          </div>

          <div>
            <FieldLabel htmlFor="mil-notes">Baking Notes</FieldLabel>
            <textarea id="mil-notes" rows={3} value={form.bakingNotes} onChange={(e) => setForm({ ...form, bakingNotes: e.target.value })} className={inputClassName} />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={secondaryButtonClass}>
              Cancel
            </button>
            <button type="submit" className={primaryButtonClass}>
              {editingId ? 'Save Changes' : 'Add Variety'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
