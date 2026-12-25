/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext.tsx';
import { CapabilityProvider } from './context/CapabilityContext.tsx';
import { PublicLayout } from './components/PublicLayout.tsx';
import { WorkspaceLayout } from './components/WorkspaceLayout.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { MarketplacePage } from './pages/MarketplacePage.tsx';
import { BakeryProfilePage, FoodPassportPublicPage, ProductDetailPage } from './pages/DetailPages.tsx';
import { MomentsPage } from './pages/MomentsPage.tsx';
import { PartyPlannerPage } from './pages/PartyPlannerPage.tsx';
import { OfficePage } from './pages/OfficePage.tsx';
import { SubscriptionsPage } from './pages/SubscriptionsPage.tsx';
import { FavoritesPage } from './pages/FavoritesPage.tsx';

// Code-split heavy secondary routes so the consumer storefront loads fast on Vercel
const GeoMapPage = React.lazy(() => import('./pages/GeoMapPage.tsx').then((m) => ({ default: m.GeoMapPage })));
const CakeStudioPage = React.lazy(() => import('./pages/CakeStudioPage.tsx').then((m) => ({ default: m.CakeStudioPage })));
const CakeRequestPage = React.lazy(() => import('./pages/CakeRequestPage.tsx').then((m) => ({ default: m.CakeRequestPage })));
const ToolsPage = React.lazy(() => import('./pages/ToolsPage.tsx').then((m) => ({ default: m.ToolsPage })));
const AcademyPage = React.lazy(() => import('./pages/EcosystemPages.tsx').then((m) => ({ default: m.AcademyPage })));
const AccountPage = React.lazy(() => import('./pages/EcosystemPages.tsx').then((m) => ({ default: m.AccountPage })));
const CommunityPage = React.lazy(() => import('./pages/EcosystemPages.tsx').then((m) => ({ default: m.CommunityPage })));
const PricingPage = React.lazy(() => import('./pages/EcosystemPages.tsx').then((m) => ({ default: m.PricingPage })));
const EquipmentPage = React.lazy(() => import('./pages/B2BDomainPages.tsx').then((m) => ({ default: m.EquipmentPage })));
const FactoriesPage = React.lazy(() => import('./pages/B2BDomainPages.tsx').then((m) => ({ default: m.FactoriesPage })));
const FranchisePage = React.lazy(() => import('./pages/B2BDomainPages.tsx').then((m) => ({ default: m.FranchisePage })));
const SuppliersPage = React.lazy(() => import('./pages/B2BDomainPages.tsx').then((m) => ({ default: m.SuppliersPage })));
const JournalPage = React.lazy(() => import('./pages/EditorialPages.tsx').then((m) => ({ default: m.JournalPage })));
const RecipeLibraryPage = React.lazy(() => import('./pages/EditorialPages.tsx').then((m) => ({ default: m.RecipeLibraryPage })));
const CareersPage = React.lazy(() => import('./pages/EcosystemExpansionPages.tsx').then((m) => ({ default: m.CareersPage })));
const CorporateGiftsPage = React.lazy(() => import('./pages/EcosystemExpansionPages.tsx').then((m) => ({ default: m.CorporateGiftsPage })));
const PromotionsPage = React.lazy(() => import('./pages/EcosystemExpansionPages.tsx').then((m) => ({ default: m.PromotionsPage })));
const ServicesPage = React.lazy(() => import('./pages/EcosystemExpansionPages.tsx').then((m) => ({ default: m.ServicesPage })));
const TaxonomyExplorerPage = React.lazy(() => import('./pages/EcosystemExpansionPages.tsx').then((m) => ({ default: m.TaxonomyExplorerPage })));
const WorkspaceDashboardPage = React.lazy(() => import('./pages/WorkspaceDashboardPage.tsx').then((m) => ({ default: m.WorkspaceDashboardPage })));
const WorkspacePosPage = React.lazy(() => import('./pages/WorkspacePosPage.tsx').then((m) => ({ default: m.WorkspacePosPage })));
const AdminPage = React.lazy(() => import('./pages/WorkspaceOperationsPages.tsx').then((m) => ({ default: m.AdminPage })));
const WorkspaceInventoryPage = React.lazy(() => import('./pages/WorkspaceOperationsPages.tsx').then((m) => ({ default: m.WorkspaceInventoryPage })));
const WorkspaceOrdersPage = React.lazy(() => import('./pages/WorkspaceOperationsPages.tsx').then((m) => ({ default: m.WorkspaceOrdersPage })));
const WorkspaceProductionPage = React.lazy(() => import('./pages/WorkspaceOperationsPages.tsx').then((m) => ({ default: m.WorkspaceProductionPage })));
const WorkspaceQualityPage = React.lazy(() => import('./pages/WorkspaceOperationsPages.tsx').then((m) => ({ default: m.WorkspaceQualityPage })));
const WorkspaceRecipesPage = React.lazy(() => import('./pages/WorkspaceOperationsPages.tsx').then((m) => ({ default: m.WorkspaceRecipesPage })));
const WorkspaceAnalyticsPage = React.lazy(() => import('./pages/WorkspaceEnterprisePages.tsx').then((m) => ({ default: m.WorkspaceAnalyticsPage })));
const WorkspaceFinancePage = React.lazy(() => import('./pages/WorkspaceEnterprisePages.tsx').then((m) => ({ default: m.WorkspaceFinancePage })));
const WorkspaceSettingsPage = React.lazy(() => import('./pages/WorkspaceEnterprisePages.tsx').then((m) => ({ default: m.WorkspaceSettingsPage })));
const ExperienceCenterPage = React.lazy(() => import('./pages/ExperienceCenterPage.tsx').then((m) => ({ default: m.ExperienceCenterPage })));
const GrowthWorkspacePage = React.lazy(() => import('./pages/GrowthWorkspacePage.tsx').then((m) => ({ default: m.GrowthWorkspacePage })));

const RouteFallback: React.FC = () => (
  <div className="max-w-[1200px] mx-auto px-4 py-20 text-center text-sm text-[#543724]/65">
    Đang tải trang...
  </div>
);

const PublicShell: React.FC = () => (
  <PublicLayout>
    <Suspense fallback={<RouteFallback />}>
      <Outlet />
    </Suspense>
  </PublicLayout>
);

const ScrollToTop: React.FC = () => {
  const { pathname, search, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.querySelectorAll<HTMLElement>('main').forEach((el) => {
      el.scrollTop = 0;
    });
  }, [pathname, search, hash]);

  return null;
};

export default function App() {
  return (
    <CapabilityProvider>
      <AppProvider>
        <BrowserRouter>
        <ScrollToTop />
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            {/* Unified Consumer-First Public Shell */}
            <Route element={<PublicShell />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/discover" element={<HomePage />} />
              <Route path="/market" element={<MarketplacePage mode="market" />} />
              <Route path="/market/:category" element={<MarketplacePage mode="market" />} />
              <Route path="/fresh" element={<MarketplacePage mode="fresh" />} />
              <Route path="/wholesale" element={<MarketplacePage mode="wholesale" />} />
              <Route path="/moments" element={<MomentsPage />} />
              <Route path="/moments/:occasion" element={<MomentsPage />} />
              <Route path="/party-planner" element={<PartyPlannerPage />} />
              <Route path="/office" element={<OfficePage />} />
              <Route path="/subscriptions" element={<SubscriptionsPage />} />
              <Route path="/favorites" element={<FavoritesPage />} />
              <Route path="/suppliers" element={<SuppliersPage />} />
              <Route path="/equipment" element={<EquipmentPage />} />
              <Route path="/factories" element={<FactoriesPage />} />
              <Route path="/franchise" element={<FranchisePage />} />
              <Route path="/product/:slug" element={<ProductDetailPage />} />
              <Route path="/products/:slug" element={<ProductDetailPage />} />
              <Route path="/bakery/:slug" element={<BakeryProfilePage />} />
              <Route path="/bakeries/:slug" element={<BakeryProfilePage />} />
              <Route path="/map" element={<GeoMapPage />} />
              <Route path="/cake-studio" element={<CakeStudioPage />} />
              <Route path="/cake-request" element={<CakeRequestPage />} />
              <Route path="/cake-requests" element={<CakeRequestPage />} />
              <Route path="/tools" element={<ToolsPage />} />
              <Route path="/tools/:slug" element={<ToolsPage />} />
              <Route path="/academy" element={<AcademyPage />} />
              <Route path="/workshops" element={<AcademyPage />} />
              <Route path="/community" element={<CommunityPage />} />
              <Route path="/recipes" element={<RecipeLibraryPage />} />
              <Route path="/journal" element={<JournalPage />} />
              <Route path="/pricing" element={<PricingPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/corporate-gifts" element={<CorporateGiftsPage />} />
              <Route path="/careers" element={<CareersPage />} />
              <Route path="/taxonomy" element={<TaxonomyExplorerPage />} />
              <Route path="/promotions" element={<PromotionsPage />} />
              <Route path="/experience" element={<ExperienceCenterPage />} />
              <Route path="/passport/:code" element={<FoodPassportPublicPage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="/account/*" element={<AccountPage />} />
            </Route>

            {/* Unified Business ERP & Platform Admin Shell */}
            <Route path="/workspace" element={<WorkspaceLayout />}>
              <Route index element={<WorkspaceDashboardPage />} />
              <Route path="dashboard" element={<WorkspaceDashboardPage />} />
              <Route path="pos" element={<WorkspacePosPage />} />
              <Route path="orders" element={<WorkspaceOrdersPage />} />
              <Route path="production" element={<WorkspaceProductionPage />} />
              <Route path="recipes" element={<WorkspaceRecipesPage />} />
              <Route path="inventory" element={<WorkspaceInventoryPage />} />
              <Route path="quality" element={<WorkspaceQualityPage />} />
              <Route path="analytics" element={<WorkspaceAnalyticsPage />} />
              <Route path="growth" element={<GrowthWorkspacePage />} />
              <Route path="finance" element={<WorkspaceFinancePage />} />
              <Route path="settings" element={<WorkspaceSettingsPage />} />
            </Route>

            <Route path="/admin" element={<WorkspaceLayout />}>
              <Route index element={<AdminPage />} />
              <Route path="*" element={<AdminPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AppProvider>
  </CapabilityProvider>
  );
}
