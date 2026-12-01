import React from 'react';
import { Home, PlusCircle, Search, User, WifiOff } from 'lucide-react';
import type { ActiveTab } from '../types';
import { useAuth } from '../context/AuthContext';

interface NavigationChromeProps {
  activeTab: ActiveTab;
  onNavigateTab: (tab: ActiveTab) => void;
  onPrimaryAction: () => void;
}

export const TopNavigationBar: React.FC<NavigationChromeProps> = ({
  activeTab,
  onNavigateTab,
  onPrimaryAction,
}) => {
  const { user, business } = useAuth();

  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'home', label: 'Início' },
    { id: 'search', label: 'Pesquisar' },
    { id: 'publish', label: 'Publicar' },
    { id: 'account', label: 'Minha Conta' },
  ];

  const primaryLabel = !user
    ? 'Entrar'
    : business
      ? 'Publicar Produto'
      : 'Criar Negócio';

  return (
    <header className="sticky top-0 z-30 bg-[#0A2540] text-white border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigateTab('home')}
          className="text-lg sm:text-xl font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B00]"
        >
          Marketing Dias
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Navegação principal">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigateTab(item.id)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-white border-[#FF6B00]'
                    : 'text-slate-300 border-transparent hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onPrimaryAction}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {primaryLabel}
          </button>
        </div>
      </div>
    </header>
  );
};

export const BottomTabBar: React.FC<{
  activeTab: ActiveTab;
  onNavigateTab: (tab: ActiveTab) => void;
}> = ({ activeTab, onNavigateTab }) => {
  const tabs: { id: ActiveTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: 'Início', icon: Home },
    { id: 'search', label: 'Pesquisar', icon: Search },
    { id: 'publish', label: 'Publicar', icon: PlusCircle },
    { id: 'account', label: 'Minha Conta', icon: User },
  ];

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200"
      aria-label="Menu inferior"
    >
      <div className="grid grid-cols-4 h-16">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigateTab(tab.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                isActive ? 'text-[#FF6B00]' : 'text-slate-500 hover:text-[#0A2540]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export const OfflineBanner: React.FC = () => {
  const { isOnline } = useAuth();
  if (isOnline) return null;

  return (
    <div className="bg-orange-50 border-b border-orange-200 px-4 py-2 text-center">
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-xs sm:text-sm font-medium text-[#0A2540]">
        <WifiOff className="w-4 h-4 text-[#FF6B00] shrink-0" aria-hidden="true" />
        <span>Sem ligação à internet — A mostrar produtos guardados em cache</span>
      </div>
    </div>
  );
};
