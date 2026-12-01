/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import type { ActiveTab, Business, Product, RouteView } from './types';
import { AuthProvider, useAuth } from './context/AuthContext';
import { marketplaceService } from './lib/marketplaceService';
import { offlineCache } from './lib/offlineCache';
import { ErrorBoundary } from './components/ErrorBoundary';
import {
  BottomTabBar,
  OfflineBanner,
  TopNavigationBar,
} from './components/NavigationChrome';
import { HomeScreen } from './screens/HomeScreen';
import { SearchScreen } from './screens/SearchScreen';
import { ProductDetailsScreen } from './screens/ProductDetailsScreen';
import { BusinessStoreScreen } from './screens/BusinessStoreScreen';
import { LoginRegisterScreen } from './screens/LoginRegisterScreen';
import { MyBusinessScreen } from './screens/MyBusinessScreen';
import { CreateBusinessScreen } from './screens/CreateBusinessScreen';
import { PublishProductScreen } from './screens/PublishProductScreen';

const MarketplaceShell: React.FC = () => {
  const { user, business, isOnline } = useAuth();

  const [stack, setStack] = useState<RouteView[]>([{ name: 'tab', tab: 'home' }]);
  const [products, setProducts] = useState<Product[]>(() =>
    offlineCache.getCachedProducts()
  );
  const [recentProducts, setRecentProducts] = useState<Product[]>(() =>
    offlineCache.getRecentlyViewedProducts()
  );
  const [loadingProducts, setLoadingProducts] = useState(true);

  const currentView = stack[stack.length - 1];
  const activeTab: ActiveTab =
    currentView.name === 'tab'
      ? currentView.tab
      : currentView.name === 'publishProduct' || currentView.name === 'createBusiness'
        ? 'publish'
        : currentView.name === 'login'
          ? 'account'
          : 'home';

  const loadCatalog = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const [allProducts] = await Promise.all([
        marketplaceService.getAllProducts(isOnline),
        marketplaceService.getAllBusinesses(isOnline),
      ]);
      setProducts(allProducts);
      setRecentProducts(offlineCache.getRecentlyViewedProducts());
    } finally {
      setLoadingProducts(false);
    }
  }, [isOnline]);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const pushView = (view: RouteView) => {
    setStack((prev) => [...prev, view]);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const replaceRootTab = (tab: ActiveTab) => {
    setStack([{ name: 'tab', tab }]);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const goBack = () => {
    setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : [{ name: 'tab', tab: 'home' }]));
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleTabNavigation = (tab: ActiveTab) => {
    if (tab === 'publish') {
      if (!user) {
        pushView({ name: 'login' });
      } else if (!business) {
        pushView({ name: 'createBusiness' });
      } else {
        pushView({ name: 'publishProduct' });
      }
      return;
    }
    replaceRootTab(tab);
  };

  const handlePrimaryAction = () => {
    if (!user) {
      pushView({ name: 'login' });
    } else if (!business) {
      pushView({ name: 'createBusiness' });
    } else {
      pushView({ name: 'publishProduct' });
    }
  };

  const handleSelectProduct = (product: Product) => {
    const updatedRecent = offlineCache.addRecentlyViewedProduct(product);
    setRecentProducts(updatedRecent);
    pushView({ name: 'productDetails', product });
  };

  const handleOpenBusinessStore = (businessId: string, businessName?: string) => {
    pushView({ name: 'businessStore', businessId, businessName });
  };

  const handleEditBusiness = (biz: Business) => {
    pushView({ name: 'createBusiness', business: biz });
  };

  const handleEditProduct = (product: Product) => {
    pushView({ name: 'publishProduct', product });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0A2540]">
      <TopNavigationBar
        activeTab={activeTab}
        onNavigateTab={handleTabNavigation}
        onPrimaryAction={handlePrimaryAction}
      />

      <OfflineBanner />

      <main className="flex-1 pb-20 md:pb-6">
        {currentView.name === 'tab' && currentView.tab === 'home' && (
          <HomeScreen
            products={products}
            recentProducts={recentProducts}
            loading={loadingProducts}
            onRefresh={() => void loadCatalog()}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {currentView.name === 'tab' && currentView.tab === 'search' && (
          <SearchScreen
            products={products}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {currentView.name === 'tab' && currentView.tab === 'account' && (
          <MyBusinessScreen
            onCreateBusiness={() => pushView({ name: 'createBusiness' })}
            onEditBusiness={handleEditBusiness}
            onPublishProduct={() => pushView({ name: 'publishProduct' })}
            onEditProduct={handleEditProduct}
            onCatalogChanged={() => void loadCatalog()}
          />
        )}

        {currentView.name === 'productDetails' && (
          <ProductDetailsScreen
            product={currentView.product}
            onBack={goBack}
            onOpenBusinessStore={handleOpenBusinessStore}
          />
        )}

        {currentView.name === 'businessStore' && (
          <BusinessStoreScreen
            businessId={currentView.businessId}
            businessName={currentView.businessName}
            onBack={goBack}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {currentView.name === 'login' && (
          <LoginRegisterScreen
            onBack={goBack}
            onSuccess={() => replaceRootTab('account')}
          />
        )}

        {currentView.name === 'createBusiness' && (
          <CreateBusinessScreen
            editingBusiness={currentView.business}
            onBack={goBack}
            onSaved={() => {
              void loadCatalog();
              replaceRootTab('account');
            }}
          />
        )}

        {currentView.name === 'publishProduct' && (
          <PublishProductScreen
            editingProduct={currentView.product}
            onBack={goBack}
            onSaved={() => {
              void loadCatalog();
              replaceRootTab('account');
            }}
          />
        )}
      </main>

      <footer className="hidden md:block border-t border-slate-100 bg-white py-6">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between text-xs text-slate-500">
          <span>Marketing Dias — Marketplace de Angola</span>
          <span>Preços em Kwanzas (Kz)</span>
        </div>
      </footer>

      <BottomTabBar activeTab={activeTab} onNavigateTab={handleTabNavigation} />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <MarketplaceShell />
      </AuthProvider>
    </ErrorBoundary>
  );
}
