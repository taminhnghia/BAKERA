import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { auth, authFetch, logOut, signInWithGoogle } from '../lib/firebase.ts';
import { TRANSLATIONS, type SupportedLocale, type TranslationDictionary } from '../domain/i18n.ts';
import type { BakeraRoleId } from '../domain/roles.ts';

export interface CartItem {
  productId: number;
  organizationId: number;
  name: string;
  bakeryName: string;
  variantSummary: string;
  unitPriceVnd: number;
  quantity: number;
  imageUrl: string;
  isRescue?: boolean;
}

export interface UserProfile {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  loyaltyPoints: number;
  membershipTier: string;
  activeRole: BakeraRoleId;
  preferredLang: SupportedLocale;
}

interface AppContextValue {
  locale: SupportedLocale;
  setLocale: (loc: SupportedLocale) => void;
  t: TranslationDictionary;
  firebaseUser: FirebaseUser | null;
  profile: UserProfile | null;
  authLoading: boolean;
  activeRole: BakeraRoleId;
  setActiveRole: (role: BakeraRoleId) => void;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (item: Omit<CartItem, 'quantity'>, qty?: number) => void;
  updateCartQty: (productId: number, variantSummary: string, qty: number) => void;
  clearCart: () => void;
  toast: { message: string; tone: 'success' | 'error' | 'info' } | null;
  showToast: (message: string, tone?: 'success' | 'error' | 'info') => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<SupportedLocale>(() => {
    const saved = localStorage.getItem('bakera_locale') as SupportedLocale | null;
    return saved && TRANSLATIONS[saved] ? saved : 'vi';
  });
  const [activeRole, setActiveRoleState] = useState<BakeraRoleId>(() => {
    return (localStorage.getItem('bakera_demo_role') as BakeraRoleId) || 'bakery_owner';
  });
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem('bakera_cart');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; tone: 'success' | 'error' | 'info' } | null>(null);

  const showToast = (message: string, tone: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3600);
  };

  useEffect(() => {
    localStorage.setItem('bakera_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    document.documentElement.lang = locale;
    localStorage.setItem('bakera_locale', locale);
  }, [locale]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          const res = await authFetch('/api/me');
          if (res.ok) {
            const data = await res.json();
            if (data.user) {
              setProfile(data.user);
              setActiveRoleState((data.user.activeRole as BakeraRoleId) || 'bakery_owner');
            }
          }
        } catch (err) {
          console.error('Failed to sync profile:', err);
        }
      } else {
        setProfile(null);
      }
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  const setLocale = (loc: SupportedLocale) => {
    setLocaleState(loc);
    if (firebaseUser) {
      authFetch('/api/me/preferences', {
        method: 'PATCH',
        body: JSON.stringify({ activeRole, preferredLang: loc }),
      }).catch(() => {});
    }
  };

  const setActiveRole = (role: BakeraRoleId) => {
    setActiveRoleState(role);
    localStorage.setItem('bakera_demo_role', role);
    if (firebaseUser) {
      authFetch('/api/me/preferences', {
        method: 'PATCH',
        body: JSON.stringify({ activeRole: role, preferredLang: locale }),
      }).catch(() => {});
    }
    showToast(`Đã chuyển vai trò làm việc: ${role.replace(/_/g, ' ')}`, 'info');
  };

  const signIn = async () => {
    try {
      await signInWithGoogle();
      showToast('Đăng nhập BAKERA thành công.', 'success');
    } catch (err) {
      console.error(err);
      showToast('Đăng nhập bị hủy hoặc gặp sự cố popup.', 'error');
    }
  };

  const signOut = async () => {
    await logOut();
    setProfile(null);
    showToast('Đã đăng xuất tài khoản BAKERA.', 'info');
  };

  const addToCart = (item: Omit<CartItem, 'quantity'>, qty = 1) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (c) => c.productId === item.productId && c.variantSummary === item.variantSummary,
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
        return next;
      }
      return [...prev, { ...item, quantity: qty }];
    });
    showToast(`Đã thêm "${item.name}" vào giỏ hàng`, 'success');
  };

  const updateCartQty = (productId: number, variantSummary: string, qty: number) => {
    setCart((prev) =>
      qty <= 0
        ? prev.filter((c) => !(c.productId === productId && c.variantSummary === variantSummary))
        : prev.map((c) =>
            c.productId === productId && c.variantSummary === variantSummary ? { ...c, quantity: qty } : c,
          ),
    );
  };

  const clearCart = () => setCart([]);

  return (
    <AppContext.Provider
      value={{
        locale,
        setLocale,
        t: TRANSLATIONS[locale],
        firebaseUser,
        profile,
        authLoading,
        activeRole,
        setActiveRole,
        signIn,
        signOut,
        cart,
        cartOpen,
        setCartOpen,
        addToCart,
        updateCartQty,
        clearCart,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
