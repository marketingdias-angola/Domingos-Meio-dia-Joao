import type { Business, Product } from '../types';

const KEYS = {
  PRODUCTS_FEED: '@marketing_dias:products_cache_v1',
  BUSINESSES: '@marketing_dias:businesses_cache_v1',
  RECENTLY_VIEWED: '@marketing_dias:recently_viewed_v1',
};

const MAX_RECENT = 16;

export const offlineCache = {
  saveProductsFeed(products: Product[]): void {
    try {
      localStorage.setItem(KEYS.PRODUCTS_FEED, JSON.stringify(products));
    } catch {
      // Ignora caso o armazenamento local esteja cheio
    }
  },

  getCachedProducts(): Product[] {
    try {
      const raw = localStorage.getItem(KEYS.PRODUCTS_FEED);
      return raw ? (JSON.parse(raw) as Product[]) : [];
    } catch {
      return [];
    }
  },

  saveBusinesses(businesses: Business[]): void {
    try {
      localStorage.setItem(KEYS.BUSINESSES, JSON.stringify(businesses));
    } catch {
      // Ignora caso o armazenamento local esteja cheio
    }
  },

  getCachedBusinesses(): Business[] {
    try {
      const raw = localStorage.getItem(KEYS.BUSINESSES);
      return raw ? (JSON.parse(raw) as Business[]) : [];
    } catch {
      return [];
    }
  },

  addRecentlyViewedProduct(product: Product): Product[] {
    try {
      const existing = this.getRecentlyViewedProducts();
      const filtered = existing.filter((item) => item.id !== product.id);
      const updated = [product, ...filtered].slice(0, MAX_RECENT);
      localStorage.setItem(KEYS.RECENTLY_VIEWED, JSON.stringify(updated));
      return updated;
    } catch {
      return [product];
    }
  },

  getRecentlyViewedProducts(): Product[] {
    try {
      const raw = localStorage.getItem(KEYS.RECENTLY_VIEWED);
      return raw ? (JSON.parse(raw) as Product[]) : [];
    } catch {
      return [];
    }
  },
};
