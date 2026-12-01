import React from 'react';
import { CATEGORIES as CATEGORY_LIST } from '../types';

interface CategoryFilterBarProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

export const CategoryFilterBar: React.FC<CategoryFilterBarProps> = ({
  selectedCategory,
  onSelectCategory,
}) => {
  const categories = ['Todos', ...CATEGORY_LIST];

  return (
    <div
      className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1"
      role="tablist"
      aria-label="Filtrar por categoria"
    >
      {categories.map((cat) => {
        const isActive = selectedCategory === cat;
        return (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectCategory(cat)}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B00] ${
              isActive
                ? 'bg-[#0A2540] text-white'
                : 'bg-slate-100 text-[#0A2540] hover:bg-slate-200'
            }`}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
};
