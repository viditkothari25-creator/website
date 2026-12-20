import React, { useEffect, useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { DashboardView } from './components/views/DashboardView';
import { RecipeGeneratorView } from './components/views/RecipeGeneratorView';
import { IngredientDatabaseView } from './components/views/IngredientDatabaseView';
import { MilletDatabaseView } from './components/views/MilletDatabaseView';
import { NutritionalAnalysisView } from './components/views/NutritionalAnalysisView';
import { ConsumerSentimentView } from './components/views/ConsumerSentimentView';
import { RecipeComparisonView } from './components/views/RecipeComparisonView';
import { ProductValidationView } from './components/views/ProductValidationView';
import { ResearchReportsView } from './components/views/ResearchReportsView';
import { SettingsView } from './components/views/SettingsView';
import { PRELOADED_DEMO_RECIPE } from './data/seedData';
import {
  generateSampleFormulation,
  loadPlatformState,
  resetPlatformState,
  savePlatformState,
} from './services/repository';
import {
  ConsumerReview,
  GeneratorInput,
  Ingredient,
  LabResult,
  MilletPlatformState,
  MilletVariety,
  NavigationSection,
  PlatformSettings,
  Recipe,
  ResearchChatThread,
  SensoryEvaluation,
} from './types/domain';

export default function App() {
  const [state, setState] = useState<MilletPlatformState>(() => loadPlatformState());
  const [activeSection, setActiveSection] = useState<NavigationSection>('dashboard');
  const [activeRecipe, setActiveRecipe] = useState<Recipe>(() => {
    const initial = loadPlatformState();
    return initial.recipes[0] ?? PRELOADED_DEMO_RECIPE;
  });
  const [comparisonIds, setComparisonIds] = useState<string[]>(() => {
    const initial = loadPlatformState();
    return initial.recipes.slice(0, 3).map((r) => r.id);
  });
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    savePlatformState(state);
  }, [state]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 2600);
  };

  const pendingValidationsCount = state.labResults.filter((l) => l.status === 'Pending Lab').length;

  const handleGenerate = (input: GeneratorInput): Recipe => {
    const nextSeq = state.generatedCount + 1;
    const generated = generateSampleFormulation(input, state.milletVarieties, nextSeq);
    setState((prev) => ({ ...prev, generatedCount: nextSeq }));
    setActiveRecipe(generated);
    showToast(`Generated sample formulation ${generated.id}`);
    return generated;
  };

  const handleSaveRecipe = (recipe: Recipe) => {
    setState((prev) => {
      const exists = prev.recipes.some((r) => r.id === recipe.id);
      const recipes = exists
        ? prev.recipes.map((r) => (r.id === recipe.id ? recipe : r))
        : [recipe, ...prev.recipes];
      return { ...prev, recipes };
    });
    setActiveRecipe(recipe);
    showToast(`Saved ${recipe.name} to recipe library`);
  };

  const handleUpdateRecipe = (recipe: Recipe) => {
    setState((prev) => {
      const exists = prev.recipes.some((r) => r.id === recipe.id);
      return {
        ...prev,
        recipes: exists
          ? prev.recipes.map((r) => (r.id === recipe.id ? recipe : r))
          : [recipe, ...prev.recipes],
      };
    });
    setActiveRecipe(recipe);
    showToast(`Updated ${recipe.id}`);
  };

  const handleCompareRecipe = (recipeOrId: Recipe | string) => {
    const targetId = typeof recipeOrId === 'string' ? recipeOrId : recipeOrId.id;
    if (typeof recipeOrId !== 'string') {
      setState((prev) =>
        prev.recipes.some((r) => r.id === recipeOrId.id)
          ? prev
          : { ...prev, recipes: [recipeOrId, ...prev.recipes] }
      );
    }
    setComparisonIds((prev) => {
      if (prev.includes(targetId)) return prev;
      if (prev.length >= 4) return [...prev.slice(1), targetId];
      return [...prev, targetId];
    });
    setActiveSection('comparison');
  };

  const toggleComparisonId = (id: string) => {
    setComparisonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : prev.length < 4 ? [...prev, id] : prev
    );
  };

  const handleAddIngredient = (ing: Ingredient) => {
    setState((prev) => ({ ...prev, ingredients: [ing, ...prev.ingredients] }));
    showToast(`Added ${ing.name}`);
  };

  const handleUpdateIngredient = (ing: Ingredient) => {
    setState((prev) => ({
      ...prev,
      ingredients: prev.ingredients.map((i) => (i.id === ing.id ? ing : i)),
    }));
    showToast(`Updated ${ing.name}`);
  };

  const handleDeleteIngredient = (id: string) => {
    setState((prev) => ({
      ...prev,
      ingredients: prev.ingredients.filter((i) => i.id !== id),
    }));
    showToast('Ingredient removed');
  };

  const handleAddMillet = (m: MilletVariety) => {
    setState((prev) => ({ ...prev, milletVarieties: [...prev.milletVarieties, m] }));
    showToast(`Added ${m.name}`);
  };

  const handleUpdateMillet = (m: MilletVariety) => {
    setState((prev) => ({
      ...prev,
      milletVarieties: prev.milletVarieties.map((item) => (item.id === m.id ? m : item)),
    }));
    showToast(`Updated ${m.name}`);
  };

  const handleUseMilletInGenerator = (milletId: string) => {
    const millet = state.milletVarieties.find((m) => m.id === milletId) ?? state.milletVarieties[0];
    const generated = generateSampleFormulation(
      {
        productType: 'Muffins',
        milletVarietyId: millet.id,
        incorporationPct: Math.min(60, millet.recommendedMaxIncorporationPct),
        objective: 'High protein',
        totalFlourGrams: state.settings.defaultFlourGrams,
        servings: state.settings.defaultServings,
        preferences: ['Whole wheat blend', 'No refined sugar'],
      },
      state.milletVarieties,
      state.generatedCount + 1
    );
    setActiveRecipe(generated);
    setActiveSection('generator');
  };

  const handleAddReview = (review: ConsumerReview) => {
    setState((prev) => ({ ...prev, reviews: [review, ...prev.reviews] }));
    showToast(`Logged review (${review.polarity})`);
  };

  const handleAddSensory = (ev: SensoryEvaluation) => {
    setState((prev) => ({ ...prev, sensoryEvaluations: [ev, ...prev.sensoryEvaluations] }));
    showToast(`Recorded sensory score (${ev.overallAcceptability}/9)`);
  };

  const handleAddLabResult = (lab: LabResult) => {
    setState((prev) => ({
      ...prev,
      labResults: [lab, ...prev.labResults],
      recipes: prev.recipes.map((r) =>
        r.id === lab.recipeId ? { ...r, validationStatus: lab.status } : r
      ),
    }));
    showToast(`Recorded lab batch ${lab.batchCode}`);
  };

  const handleSaveChatThreads = (chatThreads: ResearchChatThread[]) => {
    setState((prev) => ({ ...prev, chatThreads }));
  };

  const handleSaveSettings = (settings: PlatformSettings) => {
    setState((prev) => ({ ...prev, settings }));
    showToast('Platform preferences saved');
  };

  const handleResetDemoData = () => {
    const fresh = resetPlatformState();
    setState(fresh);
    setActiveRecipe(fresh.recipes[0]);
    setComparisonIds(fresh.recipes.slice(0, 3).map((r) => r.id));
    showToast('Workspace reset to initial demonstration data');
  };

  return (
    <AppShell
      activeSection={activeSection}
      onNavigate={setActiveSection}
      labName={state.settings.labName}
      leadResearcher={state.settings.leadResearcher}
      savedRecipesCount={state.recipes.length}
      pendingValidationsCount={pendingValidationsCount}
      onQuickGenerate={() => {
        setActiveSection('generator');
      }}
    >
      {activeSection === 'dashboard' && (
        <DashboardView
          recipes={state.recipes}
          millets={state.milletVarieties}
          ingredients={state.ingredients}
          generatedCount={state.generatedCount}
          reviews={state.reviews}
          sensoryEvaluations={state.sensoryEvaluations}
          labResults={state.labResults}
          showWarnings={state.settings.showIllustrativeWarnings}
          onNavigate={setActiveSection}
          onOpenRecipeInGenerator={(recipe) => {
            setActiveRecipe(recipe);
            setActiveSection('generator');
          }}
          onCompareRecipe={handleCompareRecipe}
        />
      )}

      {activeSection === 'generator' && (
        <RecipeGeneratorView
          millets={state.milletVarieties}
          activeRecipe={activeRecipe}
          savedRecipeIds={state.recipes.map((r) => r.id)}
          showWarnings={state.settings.showIllustrativeWarnings}
          onGenerate={handleGenerate}
          onSaveRecipe={handleSaveRecipe}
          onUpdateRecipe={handleUpdateRecipe}
          onCompareRecipe={handleCompareRecipe}
        />
      )}

      {activeSection === 'ingredients' && (
        <IngredientDatabaseView
          ingredients={state.ingredients}
          showWarnings={state.settings.showIllustrativeWarnings}
          onAdd={handleAddIngredient}
          onUpdate={handleUpdateIngredient}
          onDelete={handleDeleteIngredient}
        />
      )}

      {activeSection === 'millets' && (
        <MilletDatabaseView
          millets={state.milletVarieties}
          showWarnings={state.settings.showIllustrativeWarnings}
          onAdd={handleAddMillet}
          onUpdate={handleUpdateMillet}
          onUseInGenerator={handleUseMilletInGenerator}
        />
      )}

      {activeSection === 'nutrition' && (
        <NutritionalAnalysisView
          recipes={state.recipes}
          millets={state.milletVarieties}
          showWarnings={state.settings.showIllustrativeWarnings}
        />
      )}

      {activeSection === 'sentiment' && (
        <ConsumerSentimentView
          reviews={state.reviews}
          recipes={state.recipes}
          showWarnings={state.settings.showIllustrativeWarnings}
          onAddReview={handleAddReview}
        />
      )}

      {activeSection === 'comparison' && (
        <RecipeComparisonView
          recipes={state.recipes}
          selectedIds={comparisonIds}
          showWarnings={state.settings.showIllustrativeWarnings}
          onToggleId={toggleComparisonId}
          onOpenRecipe={(recipe) => {
            setActiveRecipe(recipe);
            setActiveSection('generator');
          }}
        />
      )}

      {activeSection === 'validation' && (
        <ProductValidationView
          recipes={state.recipes}
          sensoryEvaluations={state.sensoryEvaluations}
          labResults={state.labResults}
          showWarnings={state.settings.showIllustrativeWarnings}
          onAddSensory={handleAddSensory}
          onAddLabResult={handleAddLabResult}
        />
      )}

      {activeSection === 'reports' && (
        <ResearchReportsView
          recipes={state.recipes}
          chatThreads={state.chatThreads ?? []}
          onSaveChatThreads={handleSaveChatThreads}
          onLogExperienceToReviews={handleAddReview}
          onNotify={showToast}
        />
      )}

      {activeSection === 'settings' && (
        <SettingsView
          settings={state.settings}
          onSaveSettings={handleSaveSettings}
          onResetDemoData={handleResetDemoData}
        />
      )}

      {/* Subtle Toast Confirmation */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg bg-[#2B4A34] text-[#FBF6EC] text-xs font-medium shadow-lg border border-[#FBF6EC]/15"
        >
          {toast}
        </div>
      )}
    </AppShell>
  );
}
