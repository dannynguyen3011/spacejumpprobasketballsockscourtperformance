import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react';
import { COMBOS, PRODUCTS, type Colorway } from '../data/catalog';
import { computeTotals, type Totals } from '../lib/pricing';

export interface CartItem {
  key: string;
  refId: string;
  kind: 'product' | 'combo';
  name: string;
  variant: string;
  size: string;
  price: number;
  qty: number;
  color: Colorway;
}

interface CartState {
  items: CartItem[];
  promoCode: string | null;
}

type Action =
  | { type: 'add'; item: Omit<CartItem, 'qty'>; qty: number }
  | { type: 'setQty'; key: string; qty: number }
  | { type: 'remove'; key: string }
  | { type: 'promo'; code: string | null }
  | { type: 'clear' };

const STORAGE_KEY = 'spacejump.cart.v1';
const MAX_QTY = 99;

function reducer(state: CartState, action: Action): CartState {
  switch (action.type) {
    case 'add': {
      const existing = state.items.find((i) => i.key === action.item.key);
      const items = existing
        ? state.items.map((i) => (i.key === action.item.key ? { ...i, qty: Math.min(MAX_QTY, i.qty + action.qty) } : i))
        : [...state.items, { ...action.item, qty: action.qty }];
      return { ...state, items };
    }
    case 'setQty': {
      const items =
        action.qty <= 0
          ? state.items.filter((i) => i.key !== action.key)
          : state.items.map((i) => (i.key === action.key ? { ...i, qty: Math.min(MAX_QTY, action.qty) } : i));
      return { items, promoCode: items.length ? state.promoCode : null };
    }
    case 'remove': {
      const items = state.items.filter((i) => i.key !== action.key);
      return { items, promoCode: items.length ? state.promoCode : null };
    }
    case 'promo':
      return { ...state, promoCode: action.code };
    case 'clear':
      return { items: [], promoCode: null };
  }
}

function load(): CartState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { items: [], promoCode: null };
    const parsed = JSON.parse(raw) as CartState;
    // Bỏ những item không còn trong catalog (đổi id, xoá sản phẩm...)
    const validIds = new Set([...PRODUCTS.map((p) => p.id), ...COMBOS.map((c) => c.id)]);
    return { items: (parsed.items ?? []).filter((i) => validIds.has(i.refId)), promoCode: parsed.promoCode ?? null };
  } catch {
    return { items: [], promoCode: null };
  }
}

export interface Toast {
  id: number;
  message: string;
}

interface StoreValue {
  items: CartItem[];
  promoCode: string | null;
  count: number;
  totals: Totals;
  add: (item: Omit<CartItem, 'qty'>, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  setPromo: (code: string | null) => void;
  clear: () => void;
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  checkoutOpen: boolean;
  setCheckoutOpen: (v: boolean) => void;
  quickView: string | null;
  setQuickView: (id: string | null) => void;
  toasts: Toast[];
  toast: (message: string) => void;
  bump: number;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, dispatch] = useReducer(reducer, undefined, load);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [quickView, setQuickView] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [bump, setBump] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      /* storage có thể bị chặn (Safari private) – bỏ qua */
    }
  }, [cart]);

  const toast = useCallback((message: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
  }, []);

  const add = useCallback(
    (item: Omit<CartItem, 'qty'>, qty = 1) => {
      dispatch({ type: 'add', item, qty });
      setBump((b) => b + 1);
      toast(`Đã thêm ${qty > 1 ? `${qty} × ` : ''}${item.name} vào giỏ`);
    },
    [toast],
  );

  const value = useMemo<StoreValue>(() => {
    const subtotal = cart.items.reduce((s, i) => s + i.price * i.qty, 0);
    const hasFreeShipCombo = cart.items.some((i) => i.refId === 'combo-allstar');
    return {
      items: cart.items,
      promoCode: cart.promoCode,
      count: cart.items.reduce((s, i) => s + i.qty, 0),
      totals: computeTotals(subtotal, cart.promoCode, hasFreeShipCombo),
      add,
      setQty: (key, qty) => dispatch({ type: 'setQty', key, qty }),
      remove: (key) => dispatch({ type: 'remove', key }),
      setPromo: (code) => dispatch({ type: 'promo', code }),
      clear: () => dispatch({ type: 'clear' }),
      cartOpen,
      setCartOpen,
      checkoutOpen,
      setCheckoutOpen,
      quickView,
      setQuickView,
      toasts,
      toast,
      bump,
    };
  }, [cart, add, cartOpen, checkoutOpen, quickView, toasts, toast, bump]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}
