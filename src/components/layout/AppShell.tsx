import React, { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Database,
  FlaskConical,
  GitCompareArrows,
  LayoutDashboard,
  Menu,
  MessageCircle,
  MessageSquareText,
  Settings,
  Wheat,
  X,
} from 'lucide-react';
import { NavigationSection } from '../../types/domain';

interface NavItem {
  id: NavigationSection;
  label: string;
  group: 'Research Workspace' | 'Data & Evaluation' | 'System';
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', group: 'Research Workspace', icon: LayoutDashboard },
  { id: 'generator', label: 'AI Recipe Generator', group: 'Research Workspace', icon: FlaskConical },
  { id: 'nutrition', label: 'Nutritional Analysis', group: 'Research Workspace', icon: Activity },
  { id: 'comparison', label: 'Recipe Comparison', group: 'Research Workspace', icon: GitCompareArrows },
  { id: 'ingredients', label: 'Ingredient Database', group: 'Data & Evaluation', icon: Database },
  { id: 'millets', label: 'Millet Database', group: 'Data & Evaluation', icon: Wheat },
  { id: 'sentiment', label: 'Consumer Sentiment', group: 'Data & Evaluation', icon: MessageSquareText },
  { id: 'validation', label: 'Product Validation', group: 'Data & Evaluation', icon: CheckCircle2 },
  { id: 'reports', label: 'AI Chat', group: 'System', icon: MessageCircle },
  { id: 'settings', label: 'Settings', group: 'System', icon: Settings },
];

export function AppShell({
  activeSection,
  onNavigate,
  savedRecipesCount,
  pendingValidationsCount,
  onQuickGenerate,
  children,
}: {
  activeSection: NavigationSection;
  onNavigate: (section: NavigationSection) => void;
  labName: string;
  leadResearcher: string;
  savedRecipesCount: number;
  pendingValidationsCount: number;
  onQuickGenerate: () => void;
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeItem = NAV_ITEMS.find((n) => n.id === activeSection) ?? NAV_ITEMS[0];
  const groups: NavItem['group'][] = ['Research Workspace', 'Data & Evaluation', 'System'];

  const handleSelect = (id: NavigationSection) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  /* Sidebar uses Sage Green (25%) canvas, Olive/Forest Green (7%) active highlight,
     Muted Brown (10%) typography, and a tiny Terracotta (3%) accent for pending counts */
  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#D7E2D6] text-[#3E332A] border-r border-[#C0D0BF]">
      {/* Brand Block */}
      <div className="px-5 pt-6 pb-5 border-b border-[#C0D0BF] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-3 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2B4A34] rounded-lg"
        >
          <div className="w-9 h-9 rounded-lg bg-[#2B4A34] flex items-center justify-center shrink-0">
            <Wheat className="w-5 h-5 text-[#FBF6EC]" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="font-display text-[18px] font-semibold leading-none tracking-tight text-[#2B4A34]">
              MILLET AI
            </div>
            <div className="text-[11px] text-[#57483B] mt-1 truncate">
              Bakery Research Platform
            </div>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-lg text-[#57483B] hover:bg-[#C0D0BF]/60 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6" aria-label="Main navigation">
        {groups.map((group) => (
          <div key={group}>
            <div className="px-3 mb-2 text-[11px] font-medium text-[#57483B]">
              {group}
            </div>
            <div className="space-y-0.5">
              {NAV_ITEMS.filter((i) => i.group === group).map((item) => {
                const Icon = item.icon;
                const active = item.id === activeSection;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-[13px] transition-colors cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-[#2B4A34] ${
                      active
                        ? 'bg-[#2B4A34] text-[#FBF6EC] font-medium'
                        : 'text-[#3E332A] hover:bg-[#E5ECE4] hover:text-[#2B4A34]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${active ? 'text-[#E8D9BF]' : 'text-[#57483B]'}`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.id === 'validation' && pendingValidationsCount > 0 && (
                      <span
                        className={`text-[11px] font-mono tabular-nums font-medium shrink-0 ${
                          active ? 'text-[#F6E6DF]' : 'text-[#B85D3E]'
                        }`}
                      >
                        {pendingValidationsCount}
                      </span>
                    )}
                    {item.id === 'comparison' && (
                      <span
                        className={`text-[11px] font-mono tabular-nums shrink-0 ${
                          active ? 'text-[#D7E2D6]' : 'text-[#73604E]'
                        }`}
                      >
                        {savedRecipesCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FBF6EC] text-[#3E332A]">
      {/* Desktop Sidebar (Sage Green 25%) */}
      <aside className="hidden lg:block w-[256px] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-[#213A28]/40 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-[272px] max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Workspace (Warm Cream 40%) */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Breadcrumb on left, 1 primary action on right */}
        <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 lg:px-8 bg-[#FBF6EC]/95 backdrop-blur-sm border-b border-[#D8C6A5] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#57483B] hover:bg-[#E8D9BF] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs sm:text-[13px] min-w-0 whitespace-nowrap">
              <span className="text-[#73604E] hidden sm:inline">{activeItem.group}</span>
              <span className="text-[#C4AF89] hidden sm:inline" aria-hidden="true">/</span>
              <span className="font-medium text-[#3E332A] truncate">{activeItem.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onQuickGenerate}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-[#2B4A34] text-[#FBF6EC] hover:bg-[#3A5D42] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2B4A34] focus-visible:outline-offset-2"
            >
              <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
              New Formulation
            </button>
          </div>
        </header>

        {/* Main Scroll Viewport */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-[1380px] w-full mx-auto">
          <div key={activeSection} className="panel-enter">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
