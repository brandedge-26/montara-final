"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { findProduct, type Product } from "../data/products";
import { productTranslations } from "../data/editorial";
import type { CommerceItem } from "../commerce";

export type Lang = "zh" | "en" | "ja" | "ko";
export type Currency = "TWD" | "USD" | "JPY" | "KRW" | "EUR";
export type OverlayMode = "" | "search" | "bag" | "locale" | "menu";

export interface BagItem {
  id: number;
  qty: number;
}

// A bag row for a product that lives in the backend's admin-managed
// catalog (see lib/adminCatalog.ts) rather than the hardcoded one — it
// already carries its own name/image/price, so there's no numeric catalog
// id to look it up by, unlike BagItem above.
export interface AdminBagItem extends CommerceItem {
  qty: number;
}

export interface Ritual {
  id: string;
  name: string;
  ids: number[];
  // Admin-catalog objects in this ritual — a full snapshot each (same
  // reasoning as AdminBagItem: no numeric id to look one back up by), so
  // loading a saved ritual never needs a re-fetch.
  adminItems?: CommerceItem[];
}

interface PersistedState {
  lang: Lang;
  currency: Currency;
  saved: number[];
  bag: BagItem[];
  adminBag: AdminBagItem[];
  builder: number[];
  builderAdmin: CommerceItem[];
  rituals: Ritual[];
  recent: number[];
  compare: number[];
}

const STORAGE_PREFIX = "montara-v3-";
const VALID_LANGS: Lang[] = ["zh", "en", "ja", "ko"];

const DEFAULT_STATE: PersistedState = {
  lang: "zh",
  currency: "TWD",
  saved: [],
  bag: [],
  adminBag: [],
  builder: [],
  builderAdmin: [],
  rituals: [],
  recent: [],
  compare: [],
};

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + key);
    if (raw == null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch {
    // storage unavailable; ignore
  }
}

const translationMap = new Map(productTranslations.map((p) => [p.id, p]));

interface AppContextValue {
  lang: Lang;
  currency: Currency;
  saved: number[];
  bag: BagItem[];
  adminBag: AdminBagItem[];
  builder: number[];
  builderAdmin: CommerceItem[];
  rituals: Ritual[];
  recent: number[];
  compare: number[];
  bagCount: number;
  overlayMode: OverlayMode;
  toastText: string | null;

  t: (zh: string, en: string, ja?: string, ko?: string) => string;
  l: (obj?: Partial<Record<Lang, string>> | null) => string;
  name: (p?: Product | null) => string;

  setLocale: (lang: Lang, currency: Currency) => void;
  openOverlay: (mode: OverlayMode) => void;
  closeOverlay: () => void;
  showToast: (text: string) => void;
  copyText: (text: string) => Promise<void>;

  toggleSaved: (id: number) => void;
  toggleCompare: (id: number) => void;
  addBag: (id: number, qty?: number) => void;
  setBagQty: (id: number, delta: number) => void;
  removeBag: (id: number) => void;
  clearBag: () => void;
  moveBagToSaved: (id: number) => void;
  addAdminBag: (item: CommerceItem, qty?: number) => void;
  setAdminBagQty: (productHref: string, delta: number) => void;
  removeAdminBag: (productHref: string) => void;
  clearAdminBag: () => void;
  addBuilder: (id: number) => boolean;
  removeBuilder: (id: number) => void;
  addBuilderAdmin: (item: CommerceItem) => boolean;
  removeBuilderAdmin: (productHref: string) => void;
  saveRitual: (name: string) => void;
  loadRitual: (id: string) => void;
  deleteRitual: (id: string) => void;
  addRecent: (id: number) => void;
  clearRecent: () => void;
  clearAll: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(DEFAULT_STATE);
  const [overlayMode, setOverlayMode] = useState<OverlayMode>("");
  const [toastText, setToastText] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // A ref flips synchronously, so a stale-defaults write could slip out
  // between the hydration effect setting it and this component's next
  // render — state instead ensures the write effect only ever sees it
  // alongside the already-restored values, in the same render.
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // One-time hydration from localStorage after mount — it cannot be read
    // during SSR/initial render, so this intentionally updates state once
    // the real browser-stored preferences are available.
    const lang = readStorage<Lang>("lang", "zh");
    const next: PersistedState = {
      lang: VALID_LANGS.includes(lang) ? lang : "zh",
      currency: readStorage<Currency>("currency", "TWD"),
      saved: readStorage<number[]>("saved", []).filter((id) => findProduct(id)),
      bag: readStorage<BagItem[]>("bag", []).filter(
        (x) => findProduct(x.id) && Number.isInteger(x.qty) && x.qty > 0 && x.qty <= 99,
      ),
      adminBag: readStorage<AdminBagItem[]>("adminBag", []).filter(
        (x) => x?.productHref && x?.name && x?.image && x?.price && Number.isInteger(x.qty) && x.qty > 0 && x.qty <= 99,
      ),
      builder: readStorage<number[]>("builder", []).filter((id) => findProduct(id)),
      builderAdmin: readStorage<CommerceItem[]>("builderAdmin", []).filter(
        (x) => x?.productHref && x?.name && x?.image && x?.price,
      ),
      rituals: readStorage<Ritual[]>("rituals", []).filter(
        (r) =>
          typeof r.id === "string" &&
          typeof r.name === "string" &&
          Array.isArray(r.ids) &&
          (r.adminItems === undefined || Array.isArray(r.adminItems)),
      ),
      recent: readStorage<number[]>("recent", []).filter((id) => findProduct(id)),
      compare: readStorage<number[]>("compare", [])
        .filter((id) => findProduct(id))
        .slice(0, 3),
    };
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState(next);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    writeStorage("lang", state.lang);
    writeStorage("currency", state.currency);
    writeStorage("saved", state.saved);
    writeStorage("bag", state.bag);
    writeStorage("adminBag", state.adminBag);
    writeStorage("builder", state.builder);
    writeStorage("builderAdmin", state.builderAdmin);
    writeStorage("rituals", state.rituals);
    writeStorage("recent", state.recent);
    writeStorage("compare", state.compare);
  }, [state, hydrated]);

  const t = useCallback(
    (zh: string, en: string, ja: string = en, ko: string = en) =>
      ({ zh, en, ja, ko })[state.lang],
    [state.lang],
  );

  const l = useCallback(
    (obj?: Partial<Record<Lang, string>> | null) => obj?.[state.lang] ?? obj?.en ?? "",
    [state.lang],
  );

  const name = useCallback(
    (p?: Product | null) => {
      if (!p) return "";
      if (state.lang === "zh") return p.zh;
      if (state.lang === "en") return p.en;
      const translated = translationMap.get(p.id)?.[state.lang as "ja" | "ko"];
      return translated ?? p.en;
    },
    [state.lang],
  );

  const showToast = useCallback((text: string) => {
    setToastText(text);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastText(null), 2600);
  }, []);

  const copyText = useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text);
        showToast(t("已複製。", "Copied."));
      } catch {
        showToast(t("此瀏覽器無法存取剪貼簿。請使用下載功能。", "Clipboard access is unavailable. Use the download option."));
      }
    },
    [t, showToast],
  );

  const setLocale = useCallback((lang: Lang, currency: Currency) => {
    setState((s) => ({ ...s, lang, currency }));
  }, []);

  const openOverlay = useCallback((mode: OverlayMode) => setOverlayMode(mode), []);
  const closeOverlay = useCallback(() => setOverlayMode(""), []);

  const toggleSaved = useCallback((id: number) => {
    setState((s) => ({
      ...s,
      saved: s.saved.includes(id) ? s.saved.filter((x) => x !== id) : [...s.saved, id],
    }));
  }, []);

  const toggleCompare = useCallback(
    (id: number) => {
      setState((s) => {
        if (s.compare.includes(id)) return { ...s, compare: s.compare.filter((x) => x !== id) };
        if (s.compare.length < 3) return { ...s, compare: [...s.compare, id] };
        showToast(t("一次比較最多三件物件。請先移除一件。", "Compare up to three objects. Remove one to add another."));
        return s;
      });
    },
    [showToast, t],
  );

  const addBag = useCallback(
    (id: number, qty = 1) => {
      const p = findProduct(id);
      if (!p) return;
      setState((s) => {
        const existing = s.bag.find((x) => x.id === id);
        const bag = existing
          ? s.bag.map((x) => (x.id === id ? { ...x, qty: Math.min(99, x.qty + qty) } : x))
          : [...s.bag, { id, qty: Math.min(99, Math.max(1, qty)) }];
        return { ...s, bag };
      });
      showToast(p.professional ? t("已加入專案選擇", "Added to your project selection") : t("已加入你的選擇", "Added to your selection"));
    },
    [showToast, t],
  );

  const setBagQty = useCallback((id: number, delta: number) => {
    setState((s) => ({
      ...s,
      bag: s.bag.map((x) => (x.id === id ? { ...x, qty: Math.max(1, Math.min(99, x.qty + delta)) } : x)),
    }));
  }, []);

  const removeBag = useCallback((id: number) => {
    setState((s) => ({ ...s, bag: s.bag.filter((x) => x.id !== id) }));
  }, []);

  const clearBag = useCallback(() => {
    setState((s) => ({ ...s, bag: [] }));
  }, []);

  const moveBagToSaved = useCallback((id: number) => {
    setState((s) => ({
      ...s,
      saved: s.saved.includes(id) ? s.saved : [...s.saved, id],
      bag: s.bag.filter((x) => x.id !== id),
    }));
  }, []);

  const addAdminBag = useCallback(
    (item: CommerceItem, qty = 1) => {
      setState((s) => {
        const existing = s.adminBag.find((x) => x.productHref === item.productHref);
        const adminBag = existing
          ? s.adminBag.map((x) => (x.productHref === item.productHref ? { ...x, qty: Math.min(99, x.qty + qty) } : x))
          : [...s.adminBag, { ...item, qty: Math.min(99, Math.max(1, qty)) }];
        return { ...s, adminBag };
      });
      showToast(t("已加入你的選擇", "Added to your selection"));
    },
    [showToast, t],
  );

  const setAdminBagQty = useCallback((productHref: string, delta: number) => {
    setState((s) => ({
      ...s,
      adminBag: s.adminBag.map((x) =>
        x.productHref === productHref ? { ...x, qty: Math.max(1, Math.min(99, x.qty + delta)) } : x,
      ),
    }));
  }, []);

  const removeAdminBag = useCallback((productHref: string) => {
    setState((s) => ({ ...s, adminBag: s.adminBag.filter((x) => x.productHref !== productHref) }));
  }, []);

  const clearAdminBag = useCallback(() => {
    setState((s) => ({ ...s, adminBag: [] }));
  }, []);

  const addBuilder = useCallback(
    (id: number): boolean => {
      const p = findProduct(id);
      if (!p) return false;
      let added = false;
      setState((s) => {
        if (s.builder.includes(id)) {
          showToast(t("這件物件已在你的儀式中。", "This object is already in your ritual."));
          return s;
        }
        if (s.builder.length + s.builderAdmin.length >= 4) {
          showToast(t("一份儀式最多四件物件。", "Compose a ritual with up to four objects."));
          return s;
        }
        added = true;
        return { ...s, builder: [...s.builder, id] };
      });
      if (added) showToast(t("已加入我的儀式", "Added to your ritual"));
      return added;
    },
    [showToast, t],
  );

  const removeBuilder = useCallback((id: number) => {
    setState((s) => ({ ...s, builder: s.builder.filter((x) => x !== id) }));
  }, []);

  // Same as addBuilder/removeBuilder above, for an admin-catalog object —
  // see AdminBagItem's own comment for why this stores a full snapshot
  // rather than an id to look up.
  const addBuilderAdmin = useCallback(
    (item: CommerceItem): boolean => {
      let added = false;
      setState((s) => {
        if (s.builderAdmin.some((x) => x.productHref === item.productHref)) {
          showToast(t("這件物件已在你的儀式中。", "This object is already in your ritual."));
          return s;
        }
        if (s.builder.length + s.builderAdmin.length >= 4) {
          showToast(t("一份儀式最多四件物件。", "Compose a ritual with up to four objects."));
          return s;
        }
        added = true;
        return { ...s, builderAdmin: [...s.builderAdmin, item] };
      });
      if (added) showToast(t("已加入我的儀式", "Added to your ritual"));
      return added;
    },
    [showToast, t],
  );

  const removeBuilderAdmin = useCallback((productHref: string) => {
    setState((s) => ({ ...s, builderAdmin: s.builderAdmin.filter((x) => x.productHref !== productHref) }));
  }, []);

  const saveRitual = useCallback(
    (name: string) => {
      setState((s) => {
        if (!s.builder.length && !s.builderAdmin.length) {
          showToast(t("先選擇一件物件。", "Choose an object first."));
          return s;
        }
        const title = name.trim() || t("我的礦物儀式", "My mineral ritual");
        return {
          ...s,
          rituals: [
            ...s.rituals,
            { id: "ritual-" + Date.now(), name: title, ids: [...s.builder], adminItems: [...s.builderAdmin] },
          ],
        };
      });
      showToast(t("儀式已保留在此瀏覽器。", "Your ritual is saved in this browser."));
    },
    [showToast, t],
  );

  const loadRitual = useCallback((id: string) => {
    setState((s) => {
      const r = s.rituals.find((r) => r.id === id);
      if (!r) return s;
      return { ...s, builder: [...r.ids], builderAdmin: [...(r.adminItems ?? [])] };
    });
  }, []);

  const deleteRitual = useCallback((id: string) => {
    setState((s) => ({ ...s, rituals: s.rituals.filter((r) => r.id !== id) }));
  }, []);

  const addRecent = useCallback((id: number) => {
    setState((s) => ({ ...s, recent: [id, ...s.recent.filter((x) => x !== id)].slice(0, 12) }));
  }, []);

  const clearRecent = useCallback(() => {
    setState((s) => ({ ...s, recent: [] }));
  }, []);

  const clearAll = useCallback(() => {
    setState((s) => ({
      ...s,
      saved: [],
      bag: [],
      adminBag: [],
      builder: [],
      builderAdmin: [],
      rituals: [],
      recent: [],
      compare: [],
    }));
  }, []);

  const bagCount = useMemo(
    () => state.bag.reduce((n, x) => n + x.qty, 0) + state.adminBag.reduce((n, x) => n + x.qty, 0),
    [state.bag, state.adminBag],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      ...state,
      bagCount,
      overlayMode,
      toastText,
      t,
      l,
      name,
      setLocale,
      openOverlay,
      closeOverlay,
      showToast,
      copyText,
      toggleSaved,
      toggleCompare,
      addBag,
      setBagQty,
      removeBag,
      clearBag,
      moveBagToSaved,
      addAdminBag,
      setAdminBagQty,
      removeAdminBag,
      clearAdminBag,
      addBuilder,
      removeBuilder,
      addBuilderAdmin,
      removeBuilderAdmin,
      saveRitual,
      loadRitual,
      deleteRitual,
      addRecent,
      clearRecent,
      clearAll,
    }),
    [
      state,
      bagCount,
      overlayMode,
      toastText,
      t,
      l,
      name,
      setLocale,
      openOverlay,
      closeOverlay,
      showToast,
      copyText,
      toggleSaved,
      toggleCompare,
      addBag,
      setBagQty,
      removeBag,
      clearBag,
      moveBagToSaved,
      addAdminBag,
      setAdminBagQty,
      removeAdminBag,
      clearAdminBag,
      addBuilder,
      removeBuilder,
      addBuilderAdmin,
      removeBuilderAdmin,
      saveRitual,
      loadRitual,
      deleteRitual,
      addRecent,
      clearRecent,
      clearAll,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
