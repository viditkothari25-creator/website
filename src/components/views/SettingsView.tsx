import React, { useState } from 'react';
import { Check, RotateCcw, Save } from 'lucide-react';
import { PlatformSettings } from '../../types/domain';
import { PLANNED_API_ENDPOINTS } from '../../services/repository';
import {
  FieldLabel,
  Modal,
  PageHeader,
  SectionCard,
  inputClassName,
  primaryButtonClass,
  secondaryButtonClass,
} from '../ui/Primitives';

const MODEL_TRANSPARENCY = [
  {
    capability: 'Recipe Formulation Generator',
    currentState: 'Deterministic rule-based demo logic',
    plannedState: 'Constrained optimization + FastAPI ML service',
  },
  {
    capability: 'Generative Bakery Models (GAN / VAE)',
    currentState: 'Not implemented in demonstration',
    plannedState: 'Future research integration once training datasets are curated',
  },
  {
    capability: 'Nutritional Prediction',
    currentState: 'Illustrative weighted reference estimates',
    plannedState: 'Regression model calibrated against lab proximate assays',
  },
  {
    capability: 'Consumer Sentiment Scoring',
    currentState: 'Transparent keyword-lexicon helper',
    plannedState: 'Fine-tuned NLP sentiment & aspect extraction pipeline',
  },
  {
    capability: 'Data Persistence',
    currentState: 'Browser localStorage (single-user demo)',
    plannedState: 'Python FastAPI + PostgreSQL database backend',
  },
];

export function SettingsView({
  settings,
  onSaveSettings,
  onResetDemoData,
}: {
  settings: PlatformSettings;
  onSaveSettings: (next: PlatformSettings) => void;
  onResetDemoData: () => void;
}) {
  const [form, setForm] = useState<PlatformSettings>({ ...settings });
  const [savedFlag, setSavedFlag] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(form);
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 2000);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings &amp; Backend Readiness"
        subtitle="Configure laboratory profile defaults, illustrative disclaimer preferences, and future Python FastAPI / PostgreSQL integration placeholders."
      />

      <form onSubmit={handleSave} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <SectionCard
            title="Research Lab Profile"
            description="Used to personalize your workspace defaults."
          >
            <div className="space-y-4">
              <div>
                <FieldLabel htmlFor="set-lab">Laboratory Name</FieldLabel>
                <input id="set-lab" type="text" value={form.labName} onChange={(e) => setForm({ ...form, labName: e.target.value })} className={inputClassName} />
              </div>
              <div>
                <FieldLabel htmlFor="set-lead">Lead Researcher</FieldLabel>
                <input id="set-lead" type="text" value={form.leadResearcher} onChange={(e) => setForm({ ...form, leadResearcher: e.target.value })} className={inputClassName} />
              </div>
              <div>
                <FieldLabel htmlFor="set-inst">Institution / Unit</FieldLabel>
                <input id="set-inst" type="text" value={form.institution} onChange={(e) => setForm({ ...form, institution: e.target.value })} className={inputClassName} />
              </div>
              <label className="flex items-start gap-3 pt-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.showIllustrativeWarnings}
                  onChange={(e) => setForm({ ...form, showIllustrativeWarnings: e.target.checked })}
                  className="accent-[#2B4A34] w-4 h-4 mt-0.5"
                />
                <span className="text-xs text-[#57483B] leading-relaxed">
                  Display illustrative demonstration notices across research modules so unvalidated values remain clearly marked.
                </span>
              </label>
            </div>
          </SectionCard>

          <SectionCard
            title="Formulation &amp; Architecture Placeholders"
            description="Ready for swapping local storage with a Python FastAPI + PostgreSQL backend."
          >
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <FieldLabel htmlFor="set-flour" hint="g">Default Total Flour</FieldLabel>
                  <input id="set-flour" type="number" min={50} max={5000} value={form.defaultFlourGrams} onChange={(e) => setForm({ ...form, defaultFlourGrams: Number(e.target.value) })} className={`${inputClassName} font-mono tabular-nums`} />
                </div>
                <div>
                  <FieldLabel htmlFor="set-serv">Default Servings</FieldLabel>
                  <input id="set-serv" type="number" min={1} max={100} value={form.defaultServings} onChange={(e) => setForm({ ...form, defaultServings: Number(e.target.value) })} className={`${inputClassName} font-mono tabular-nums`} />
                </div>
              </div>
              <div>
                <FieldLabel htmlFor="set-api">Future FastAPI Base URL (placeholder)</FieldLabel>
                <input id="set-api" type="text" value={form.futureApiBaseUrl} onChange={(e) => setForm({ ...form, futureApiBaseUrl: e.target.value })} className={`${inputClassName} font-mono text-xs`} />
              </div>
              <div>
                <FieldLabel htmlFor="set-db">Future PostgreSQL Target (placeholder)</FieldLabel>
                <input id="set-db" type="text" value={form.futureDatabaseTarget} onChange={(e) => setForm({ ...form, futureDatabaseTarget: e.target.value })} className={`${inputClassName} font-mono text-xs`} />
              </div>
              <div className="flex justify-end pt-2">
                <button type="submit" className={primaryButtonClass}>
                  {savedFlag ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      Preferences Saved
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" aria-hidden="true" />
                      Save Preferences
                    </>
                  )}
                </button>
              </div>
            </div>
          </SectionCard>
        </div>
      </form>

      {/* AI/ML Transparency Matrix */}
      <SectionCard
        title="Demonstration Logic vs. Planned AI/ML Capabilities"
        description="Explicit distinction between active prototype logic and future backend machine learning."
        noPadding
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-[#E8D9BF] text-[11px] font-medium text-[#73604E]">
                <th className="py-3 pl-5 pr-3">Platform Capability</th>
                <th className="py-3 px-3">Active Demonstration Status</th>
                <th className="py-3 pl-3 pr-5">Planned Backend / ML Integration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8D9BF]">
              {MODEL_TRANSPARENCY.map((row) => (
                <tr key={row.capability}>
                  <td className="py-3 pl-5 pr-3 font-medium text-[#3E332A]">{row.capability}</td>
                  <td className="py-3 px-3 text-[#9A7742] text-xs">{row.currentState}</td>
                  <td className="py-3 pl-3 pr-5 text-[#57483B] text-xs">{row.plannedState}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Planned FastAPI Endpoints + Reset */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <SectionCard
          title="Planned FastAPI Endpoint Contract"
          description="Service layer methods map cleanly to these REST paths."
          className="lg:col-span-8"
          noPadding
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E8D9BF] text-[11px] font-medium text-[#73604E]">
                  <th className="py-2.5 pl-5 pr-3">Method</th>
                  <th className="py-2.5 px-3">Endpoint Path</th>
                  <th className="py-2.5 pl-3 pr-5">Module</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8D9BF] font-mono">
                {PLANNED_API_ENDPOINTS.map((ep) => (
                  <tr key={ep.path}>
                    <td className="py-2.5 pl-5 pr-3 text-[#2B4A34] font-semibold">{ep.method}</td>
                    <td className="py-2.5 px-3 text-[#3E332A]">{ep.path}</td>
                    <td className="py-2.5 pl-3 pr-5 font-sans text-[#73604E]">{ep.module}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <SectionCard
          title="Reset Demonstration Data"
          description="Restore the initial preloaded Pearl Millet Muffins recipe and sample records."
          className="lg:col-span-4"
        >
          <p className="text-xs text-[#73604E] leading-relaxed mb-4">
            This clears custom edits, saved formulations, consumer reviews, and lab records stored locally in your browser.
          </p>
          <button
            type="button"
            onClick={() => setResetModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 w-full px-4 py-2 text-xs font-medium rounded-lg border border-[#B85D3E]/40 text-[#B85D3E] hover:bg-[#F6E6DF] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset to Initial Demo State
          </button>
        </SectionCard>
      </div>

      <Modal
        open={resetModalOpen}
        title="Reset Demonstration Workspace?"
        subtitle="All locally saved changes will be replaced with the original seed dataset."
        onClose={() => setResetModalOpen(false)}
        maxWidth="max-w-md"
      >
        <p className="text-sm text-[#57483B] leading-relaxed mb-5">
          This action restores the preloaded Pearl Millet Muffins recipe (65% incorporation, 250 g flour, 240 kcal / 10 g protein) and all initial sample datasets.
        </p>
        <div className="flex justify-end gap-2.5">
          <button type="button" onClick={() => setResetModalOpen(false)} className={secondaryButtonClass}>
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onResetDemoData();
              setResetModalOpen(false);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-[#B85D3E] text-[#FFFFFF] hover:bg-[#9C4A2E] transition-colors cursor-pointer"
          >
            Confirm Reset
          </button>
        </div>
      </Modal>
    </div>
  );
}
