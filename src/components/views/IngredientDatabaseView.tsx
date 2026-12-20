import React, { useMemo, useState } from 'react';
import { Download, Edit3, Plus, Trash2 } from 'lucide-react';
import { Ingredient, IngredientCategory } from '../../types/domain';
import { exportToCsv } from '../../services/repository';
import {
  DemonstrationNotice,
  EmptyState,
  FieldLabel,
  Modal,
  PageHeader,
  SearchInput,
  SectionCard,
  inputClassName,
  primaryButtonClass,
  secondaryButtonClass,
} from '../ui/Primitives';

const CATEGORIES: Array<'All' | IngredientCategory> = [
  'All',
  'Millet Flour',
  'Base Flour',
  'Protein & Binder',
  'Sweetener',
  'Fat & Oil',
  'Leavening & Salt',
  'Inclusions & Spices',
];

const EMPTY_FORM: Omit<Ingredient, 'id'> = {
  name: '',
  category: 'Millet Flour',
  defaultUnit: 'g',
  functionalRole: '',
  allergens: 'None',
  costPerKgUsd: 3.0,
  nutritionPer100g: {
    calories: 340,
    protein: 10,
    carbohydrates: 65,
    fat: 3,
    fibre: 7,
  },
  sourceNote: 'User-entered demo record',
};

export function IngredientDatabaseView({
  ingredients,
  showWarnings,
  onAdd,
  onUpdate,
  onDelete,
}: {
  ingredients: Ingredient[];
  showWarnings: boolean;
  onAdd: (ingredient: Ingredient) => void;
  onUpdate: (ingredient: Ingredient) => void;
  onDelete: (id: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | IngredientCategory>('All');
  const [sortBy, setSortBy] = useState<'name' | 'protein' | 'fibre' | 'calories'>('name');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Ingredient, 'id'>>(EMPTY_FORM);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ingredients
      .filter((ing) => (category === 'All' ? true : ing.category === category))
      .filter(
        (ing) =>
          !q ||
          ing.name.toLowerCase().includes(q) ||
          ing.functionalRole.toLowerCase().includes(q) ||
          ing.category.toLowerCase().includes(q)
      )
      .sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        return b.nutritionPer100g[sortBy] - a.nutritionPer100g[sortBy];
      });
  }, [ingredients, search, category, sortBy]);

  const openAdd = () => {
    setEditingId(null);
    setForm(structuredClone(EMPTY_FORM));
    setModalOpen(true);
  };

  const openEdit = (ing: Ingredient) => {
    setEditingId(ing.id);
    setForm({
      name: ing.name,
      category: ing.category,
      defaultUnit: ing.defaultUnit,
      functionalRole: ing.functionalRole,
      allergens: ing.allergens,
      costPerKgUsd: ing.costPerKgUsd,
      nutritionPer100g: { ...ing.nutritionPer100g },
      sourceNote: ing.sourceNote,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editingId) {
      onUpdate({ ...form, id: editingId });
    } else {
      onAdd({
        ...form,
        id: `ing-${Date.now()}`,
      });
    }
    setModalOpen(false);
  };

  const handleExport = () => {
    exportToCsv(
      'millet-ai-ingredients-demo.csv',
      filtered.map((i) => ({
        ID: i.id,
        Name: i.name,
        Category: i.category,
        Role: i.functionalRole,
        Calories_100g: i.nutritionPer100g.calories,
        Protein_g_100g: i.nutritionPer100g.protein,
        Carbs_g_100g: i.nutritionPer100g.carbohydrates,
        Fat_g_100g: i.nutritionPer100g.fat,
        Fibre_g_100g: i.nutritionPer100g.fibre,
        Allergens: i.allergens,
        Cost_USD_per_kg: i.costPerKgUsd,
      }))
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ingredient Database"
        subtitle="Manage bakery ingredient composition records (per 100 g reference basis), allergens, and functional formulation roles."
        actions={
          <>
            <button type="button" onClick={handleExport} className={secondaryButtonClass}>
              <Download className="w-4 h-4" aria-hidden="true" />
              Export CSV
            </button>
            <button type="button" onClick={openAdd} className={primaryButtonClass}>
              <Plus className="w-4 h-4" aria-hidden="true" />
              Add Ingredient
            </button>
          </>
        }
      />

      {showWarnings && (
        <DemonstrationNotice
          compact
          message="All ingredient nutritional compositions per 100 g and cost figures are illustrative reference values for prototyping and are not scientifically validated laboratory data."
        />
      )}

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                category === cat
                  ? 'bg-[#2B4A34] text-[#FBF6EC]'
                  : 'bg-[#E8D9BF] text-[#57483B] hover:bg-[#D8C6A5]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search ingredients..."
            className="w-full sm:w-60"
          />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="Sort ingredients"
            className="px-3 py-2 text-xs bg-[#FFFDF8] border border-[#D8C6A5] rounded-lg text-[#3E332A] focus:outline-none focus:border-[#2B4A34]"
          >
            <option value="name">Sort: Name</option>
            <option value="protein">Sort: Protein</option>
            <option value="fibre">Sort: Fibre</option>
            <option value="calories">Sort: Calories</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <SectionCard noPadding>
        {filtered.length === 0 ? (
          <EmptyState
            title="No matching ingredients"
            description="Adjust your search query or category filter, or add a new ingredient record."
            actionLabel="Add Ingredient"
            onAction={openAdd}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E8D9BF] text-[11px] font-medium text-[#73604E]">
                  <th className="py-3 pl-5 pr-3">Ingredient</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3 text-right">kcal</th>
                  <th className="py-3 px-3 text-right">Protein</th>
                  <th className="py-3 px-3 text-right">Carbs</th>
                  <th className="py-3 px-3 text-right">Fat</th>
                  <th className="py-3 px-3 text-right">Fibre</th>
                  <th className="py-3 px-3 text-right">$/kg</th>
                  <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8D9BF] text-[13px]">
                {filtered.map((ing) => (
                  <tr key={ing.id} className="hover:bg-[#F2E8D5]/50 transition-colors">
                    <td className="py-3 pl-5 pr-3">
                      <p className="font-medium text-[#3E332A]">{ing.name}</p>
                      <p className="text-[11px] text-[#73604E]">
                        {ing.functionalRole} · Allergen: {ing.allergens}
                      </p>
                    </td>
                    <td className="py-3 px-3 text-xs text-[#57483B] whitespace-nowrap">
                      {ing.category}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#3E332A]">
                      {ing.nutritionPer100g.calories}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#2B4A34] font-medium">
                      {ing.nutritionPer100g.protein.toFixed(1)} g
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#57483B]">
                      {ing.nutritionPer100g.carbohydrates.toFixed(1)} g
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#57483B]">
                      {ing.nutritionPer100g.fat.toFixed(1)} g
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#57483B]">
                      {ing.nutritionPer100g.fibre.toFixed(1)} g
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#73604E]">
                      ${ing.costPerKgUsd.toFixed(2)}
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEdit(ing)}
                        aria-label={`Edit ${ing.name}`}
                        className="p-1.5 rounded-lg text-[#73604E] hover:bg-[#E8D9BF] hover:text-[#2B4A34] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(ing.id)}
                        aria-label={`Delete ${ing.name}`}
                        className="p-1.5 rounded-lg text-[#73604E] hover:bg-[#F6E6DF] hover:text-[#B85D3E] cursor-pointer ml-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        title={editingId ? 'Edit Ingredient Composition' : 'Add New Ingredient'}
        subtitle="Nutritional values are recorded per 100 g reference weight."
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <FieldLabel htmlFor="ing-name">Ingredient Name</FieldLabel>
              <input
                id="ing-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Amaranth flour"
                className={inputClassName}
              />
            </div>
            <div>
              <FieldLabel htmlFor="ing-cat">Category</FieldLabel>
              <select
                id="ing-cat"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as IngredientCategory })}
                className={inputClassName}
              >
                {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <FieldLabel htmlFor="ing-role">Functional Baking Role</FieldLabel>
            <input
              id="ing-role"
              type="text"
              value={form.functionalRole}
              onChange={(e) => setForm({ ...form, functionalRole: e.target.value })}
              placeholder="e.g., Protein enrichment & moisture retention"
              className={inputClassName}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div>
              <FieldLabel htmlFor="ing-kcal">kcal</FieldLabel>
              <input id="ing-kcal" type="number" value={form.nutritionPer100g.calories} onChange={(e) => setForm({ ...form, nutritionPer100g: { ...form.nutritionPer100g, calories: Number(e.target.value) } })} className={`${inputClassName} font-mono tabular-nums`} />
            </div>
            <div>
              <FieldLabel htmlFor="ing-pro">Protein (g)</FieldLabel>
              <input id="ing-pro" type="number" step="0.1" value={form.nutritionPer100g.protein} onChange={(e) => setForm({ ...form, nutritionPer100g: { ...form.nutritionPer100g, protein: Number(e.target.value) } })} className={`${inputClassName} font-mono tabular-nums`} />
            </div>
            <div>
              <FieldLabel htmlFor="ing-carb">Carbs (g)</FieldLabel>
              <input id="ing-carb" type="number" step="0.1" value={form.nutritionPer100g.carbohydrates} onChange={(e) => setForm({ ...form, nutritionPer100g: { ...form.nutritionPer100g, carbohydrates: Number(e.target.value) } })} className={`${inputClassName} font-mono tabular-nums`} />
            </div>
            <div>
              <FieldLabel htmlFor="ing-fat">Fat (g)</FieldLabel>
              <input id="ing-fat" type="number" step="0.1" value={form.nutritionPer100g.fat} onChange={(e) => setForm({ ...form, nutritionPer100g: { ...form.nutritionPer100g, fat: Number(e.target.value) } })} className={`${inputClassName} font-mono tabular-nums`} />
            </div>
            <div>
              <FieldLabel htmlFor="ing-fib">Fibre (g)</FieldLabel>
              <input id="ing-fib" type="number" step="0.1" value={form.nutritionPer100g.fibre} onChange={(e) => setForm({ ...form, nutritionPer100g: { ...form.nutritionPer100g, fibre: Number(e.target.value) } })} className={`${inputClassName} font-mono tabular-nums`} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <FieldLabel htmlFor="ing-all">Allergens</FieldLabel>
              <input id="ing-all" type="text" value={form.allergens} onChange={(e) => setForm({ ...form, allergens: e.target.value })} className={inputClassName} />
            </div>
            <div>
              <FieldLabel htmlFor="ing-cost">Illustrative Cost (USD / kg)</FieldLabel>
              <input id="ing-cost" type="number" step="0.1" value={form.costPerKgUsd} onChange={(e) => setForm({ ...form, costPerKgUsd: Number(e.target.value) })} className={`${inputClassName} font-mono tabular-nums`} />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={secondaryButtonClass}>
              Cancel
            </button>
            <button type="submit" className={primaryButtonClass}>
              {editingId ? 'Save Changes' : 'Add Ingredient'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
