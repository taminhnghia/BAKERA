/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext.tsx';
import { PublicLayout } from './components/PublicLayout.tsx';
import { WorkspaceLayout } from './components/WorkspaceLayout.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { MarketplacePage } from './pages/MarketplacePage.tsx';
import { BakeryProfilePage, FoodPassportPublicPage, ProductDetailPage } from './pages/DetailPages.tsx';
import { GeoMapPage } from './pages/GeoMapPage.tsx';
import { CakeStudioPage } from './pages/CakeStudioPage.tsx';
import { CakeRequestPage } from './pages/CakeRequestPage.tsx';
import { ToolsPage } from './pages/ToolsPage.tsx';
import { AcademyPage, AccountPage, CommunityPage, PricingPage } from './pages/EcosystemPages.tsx';
import { WorkspaceDashboardPage } from './pages/WorkspaceDashboardPage.tsx';
import { WorkspacePosPage } from './pages/WorkspacePosPage.tsx';
import {
  AdminPage,
  WorkspaceInventoryPage,
  WorkspaceOrdersPage,
  WorkspaceProductionPage,
  WorkspaceQualityPage,
  WorkspaceRecipesPage,
} from './pages/WorkspaceOperationsPages.tsx';

const PublicShell: React.FC = () => (
  <PublicLayout>
    <Outlet />
  </PublicLayout>
);

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Unified Public Ecosystem Shell */}
          <Route element={<PublicShell />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/discover" element={<HomePage />} />
            <Route path="/market" element={<MarketplacePage mode="market" />} />
            <Route path="/market/:category" element={<MarketplacePage mode="market" />} />
            <Route path="/fresh" element={<MarketplacePage mode="fresh" />} />
            <Route path="/wholesale" element={<MarketplacePage mode="wholesale" />} />
            <Route path="/suppliers" element={<MarketplacePage mode="wholesale" />} />
            <Route path="/equipment" element={<MarketplacePage mode="wholesale" />} />
            <Route path="/factories" element={<MarketplacePage mode="wholesale" />} />
            <Route path="/franchise" element={<MarketplacePage mode="wholesale" />} />
            <Route path="/product/:slug" element={<ProductDetailPage />} />
            <Route path="/bakery/:slug" element={<BakeryProfilePage />} />
            <Route path="/map" element={<GeoMapPage />} />
            <Route path="/cake-studio" element={<CakeStudioPage />} />
            <Route path="/cake-requests" element={<CakeRequestPage />} />
            <Route path="/tools" element={<ToolsPage />} />
            <Route path="/tools/:slug" element={<ToolsPage />} />
            <Route path="/academy" element={<AcademyPage />} />
            <Route path="/workshops" element={<AcademyPage />} />
            <Route path="/community" element={<CommunityPage />} />
            <Route path="/recipes" element={<CommunityPage />} />
            <Route path="/journal" element={<CommunityPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/passport/:code" element={<FoodPassportPublicPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/account/*" element={<AccountPage />} />
          </Route>

          {/* Unified Business ERP & Platform Admin Shell */}
          <Route path="/workspace" element={<WorkspaceLayout />}>
            <Route index element={<WorkspaceDashboardPage />} />
            <Route path="pos" element={<WorkspacePosPage />} />
            <Route path="orders" element={<WorkspaceOrdersPage />} />
            <Route path="production" element={<WorkspaceProductionPage />} />
            <Route path="recipes" element={<WorkspaceRecipesPage />} />
            <Route path="inventory" element={<WorkspaceInventoryPage />} />
            <Route path="quality" element={<WorkspaceQualityPage />} />
            <Route path="analytics" element={<WorkspaceDashboardPage />} />
            <Route path="finance" element={<WorkspaceDashboardPage />} />
          </Route>

          <Route path="/admin" element={<WorkspaceLayout />}>
            <Route index element={<AdminPage />} />
            <Route path="*" element={<AdminPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
