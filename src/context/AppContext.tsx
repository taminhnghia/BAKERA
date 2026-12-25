import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import {
  auth,
  authFetch,
  getExplicitDemoRole,
  logOut,
  registerWithEmail,
  resetPasswordEmail,
  sendVerificationEmail,
  setExplicitDemoRole,
  signInWithEmail,
  signInWithGoogle,
} from '../lib/firebase.ts';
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

export interface UserMembership {
  organizationId: number;
  branchId: number | null;
  role: BakeraRoleId;
  status: string;
}

interface AppContextValue {
  locale: SupportedLocale;
  setLocale: (loc: SupportedLocale) => void;
  t: TranslationDictionary;
  firebaseUser: FirebaseUser | null;
  profile: UserProfile | null;
  memberships: UserMembership[];
  demoMode: boolean;
  explicitDemoRole: BakeraRoleId | null;
  activateDemoRole: (role: BakeraRoleId | null) => void;
  authLoading: boolean;
  activeRole: BakeraRoleId;
  setActiveRole: (role: BakeraRoleId) => Promise<void>;
  refreshProfile: () => Promise<void>;
  signIn: () => Promise<void>;
  emailSignIn: (email: string, password: string) => Promise<boolean>;
  emailRegister: (email: string, password: string, fullName: string) => Promise<boolean>;
  sendVerifyEmail: () => Promise<void>;
  resetPassword: (email: string) => Promise<boolean>;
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

  // Safe default: unauthenticated users are ALWAYS guests (never bakery_owner).
  const [explicitDemoRole, setExplicitDemoRoleState] = useState<BakeraRoleId | null>(() => {
    const saved = getExplicitDemoRole() as BakeraRoleId | null;
    return saved || null;
  });
  const [activeRole, setActiveRoleState] = useState<BakeraRoleId>(() => {
    const savedDemo = getExplicitDemoRole() as BakeraRoleId | null;
    return savedDemo || 'guest';
  });
  const [demoMode, setDemoMode] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [memberships, setMemberships] = useState<UserMembership[]>([]);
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

  const showToast = useCallback((message: string, tone: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3800);
  }, []);

  useEffect(() => {
    localStorage.setItem('bakera_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    document.documentElement.lang = locale;
    localStorage.setItem('bakera_locale', locale);
  }, [locale]);

  const refreshProfile = useCallback(async () => {
    try {
      const healthRes = await fetch('/api/health');
      let serverDemoMode = false;
      if (healthRes.ok) {
        const healthData = await healthRes.json();
        serverDemoMode = Boolean(healthData.demoMode);
        setDemoMode(serverDemoMode);
      }

      const currentDemo = getExplicitDemoRole() as BakeraRoleId | null;
      if (!auth.currentUser && !(serverDemoMode && currentDemo)) {
        setProfile(null);
        setMemberships([]);
        if (currentDemo && !serverDemoMode) {
          setExplicitDemoRole(null);
          setExplicitDemoRoleState(null);
        }
        setActiveRoleState('guest');
        return;
      }

      const res = await authFetch('/api/me');
      if (!res.ok) {
        setProfile(null);
        setMemberships([]);
        if (!auth.currentUser) {
          setExplicitDemoRole(null);
          setExplicitDemoRoleState(null);
          setActiveRoleState('guest');
        }
        return;
      }
      const data = await res.json();
      if (typeof data.demoMode === 'boolean') {
        setDemoMode(data.demoMode);
      }
      if (data.user) {
        setProfile(data.user);
        setMemberships(Array.isArray(data.memberships) ? data.memberships : []);
        setActiveRoleState((data.user.activeRole as BakeraRoleId) || 'consumer');
        if (data.user.preferredLang && TRANSLATIONS[data.user.preferredLang as SupportedLocale]) {
          setLocaleState(data.user.preferredLang as SupportedLocale);
        }
      } else {
        setProfile(null);
        setMemberships([]);
        setActiveRoleState(serverDemoMode && currentDemo ? currentDemo : 'guest');
      }
    } catch (err) {
      console.error('Failed to sync profile:', err);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        // Real authenticated session overrides any demo sandbox role
        setExplicitDemoRole(null);
        setExplicitDemoRoleState(null);
      }
      await refreshProfile();
      setAuthLoading(false);
    });
    return () => unsub();
  }, [refreshProfile]);

  const setLocale = (loc: SupportedLocale) => {
    setLocaleState(loc);
    if (firebaseUser) {
      // Language preference update NEVER mutates role
      authFetch('/api/me/preferences', {
        method: 'PATCH',
        body: JSON.stringify({ preferredLang: loc }),
      }).catch(() => {});
    }
  };

  const activateDemoRole = (role: BakeraRoleId | null) => {
    if (!demoMode) {
      showToast('Chế độ Demo đang tắt trên môi trường này. Vui lòng đăng nhập tài khoản thật.', 'error');
      return;
    }
    setExplicitDemoRole(role);
    setExplicitDemoRoleState(role);
    setActiveRoleState(role || 'guest');
    if (role) {
      showToast(`Đã bật hộp cát Demo (không phải quyền sản xuất): ${role.replace(/_/g, ' ')}`, 'info');
    } else {
      showToast('Đã thoát chế độ Demo — trở về vai trò Khách (Guest).', 'info');
    }
  };

  const setActiveRole = async (role: BakeraRoleId) => {
    if (firebaseUser) {
      try {
        const res = await authFetch('/api/me/preferences', {
          method: 'PATCH',
          body: JSON.stringify({ activeRole: role }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || 'Không thể nâng quyền trái phép. Vai trò do máy chủ xác thực.', 'error');
          return;
        }
        setActiveRoleState(data.user.activeRole as BakeraRoleId);
        setProfile(data.user);
        showToast(`Đã chuyển vai trò được cấp phép: ${role.replace(/_/g, ' ')}`, 'info');
      } catch {
        showToast('Không thể cập nhật vai trò lúc này.', 'error');
      }
      return;
    }
    if (demoMode) {
      activateDemoRole(role);
      return;
    }
    showToast('Vui lòng đăng nhập để sử dụng phân quyền tổ chức.', 'error');
  };

  const signIn = async () => {
    try {
      await signInWithGoogle();
      showToast('Đăng nhập BAKERA thành công.', 'success');
    } catch (err) {
      console.error(err);
      showToast('Đăng nhập Google bị hủy hoặc gặp sự cố popup.', 'error');
    }
  };

  const emailSignIn = async (email: string, password: string): Promise<boolean> => {
    try {
      await signInWithEmail(email, password);
      showToast('Đăng nhập Email thành công.', 'success');
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Email hoặc mật khẩu không hợp lệ.';
      showToast(msg, 'error');
      return false;
    }
  };

  const emailRegister = async (email: string, password: string, fullName: string): Promise<boolean> => {
    try {
      await registerWithEmail(email, password, fullName);
      showToast('Tạo tài khoản thành công. Vui lòng kiểm tra email để xác minh.', 'success');
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể tạo tài khoản.';
      showToast(msg, 'error');
      return false;
    }
  };

  const sendVerifyEmail = async () => {
    try {
      await sendVerificationEmail();
      showToast('Đã gửi lại email xác minh tài khoản.', 'success');
    } catch {
      showToast('Không thể gửi email xác minh lúc này.', 'error');
    }
  };

  const resetPassword = async (email: string): Promise<boolean> => {
    try {
      await resetPasswordEmail(email);
      showToast('Đã gửi liên kết đặt lại mật khẩu tới email của bạn.', 'success');
      return true;
    } catch {
      showToast('Không thể gửi liên kết khôi phục mật khẩu.', 'error');
      return false;
    }
  };

  const signOut = async () => {
    await logOut();
    setProfile(null);
    setMemberships([]);
    setExplicitDemoRoleState(null);
    setActiveRoleState('guest');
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
        memberships,
        demoMode,
        explicitDemoRole,
        activateDemoRole,
        authLoading,
        activeRole,
        setActiveRole,
        refreshProfile,
        signIn,
        emailSignIn,
        emailRegister,
        sendVerifyEmail,
        resetPassword,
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
