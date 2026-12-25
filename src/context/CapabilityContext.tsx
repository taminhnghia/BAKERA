import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  CACHE_VERSION,
  DEFAULT_EXPERIENCE_CAPABILITIES,
  type BakeraCapabilities,
} from '../domain/modeEngine.ts';

interface CapabilityContextValue {
  capabilities: BakeraCapabilities;
  loading: boolean;
  refreshCapabilities: () => Promise<void>;
}

const CapabilityContext = createContext<CapabilityContextValue>({
  capabilities: DEFAULT_EXPERIENCE_CAPABILITIES,
  loading: false,
  refreshCapabilities: async () => {},
});

const STORAGE_VERSION_KEY = 'bakera_cache_version';

/**
 * Unified client Capability Provider.
 * - Always fetches /api/capabilities with cache: 'no-store' (never caches across environments!).
 * - Runs safe version migration check without wiping user cart or favorites.
 */
export const CapabilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [capabilities, setCapabilities] = useState<BakeraCapabilities>(DEFAULT_EXPERIENCE_CAPABILITIES);
  const [loading, setLoading] = useState(true);

  const refreshCapabilities = useCallback(async () => {
    try {
      const res = await fetch('/api/capabilities', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as BakeraCapabilities;
      if (data && data.operatingMode && data.transactionMode) {
        setCapabilities(data);
        try {
          const prevVer = window.localStorage.getItem(STORAGE_VERSION_KEY);
          if (prevVer !== data.cacheVersion) {
            // Safe version bump: clear stale read-only/menu cache keys WITHOUT touching user cart/orders/favorites!
            window.localStorage.setItem(STORAGE_VERSION_KEY, data.cacheVersion || CACHE_VERSION);
            window.dispatchEvent(new Event('bakera-deployment-updated'));
          }
        } catch {
          // ignore storage errors
        }
      }
    } catch {
      // Keep safe Experience default if offline during initial preview render
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCapabilities();
  }, [refreshCapabilities]);

  return (
    <CapabilityContext.Provider value={{ capabilities, loading, refreshCapabilities }}>
      {children}
    </CapabilityContext.Provider>
  );
};

export function useCapabilities(): CapabilityContextValue {
  return useContext(CapabilityContext);
}
