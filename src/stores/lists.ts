import { create } from "zustand";
import { persist } from "zustand/middleware";
import { api } from "@/lib/fetcher";
import { useHydrated } from "@/hooks/use-hydrated";

export const COMPARE_MAX = 4;

interface ListsState {
  wishlist: string[];
  /** Siyahının kimə aid olduğu: null = qonaq. */
  owner: string | null;
  compare: string[];
  toggleWish: (id: string) => Promise<boolean>;
  toggleCompare: (id: string) => "added" | "removed" | "full";
  clearCompare: () => void;
  sync: (userId: string | null) => Promise<void>;
}

export const useLists = create<ListsState>()(
  persist(
    (set, get) => ({
      wishlist: [],
      owner: null,
      compare: [],
      // Optimistic: ürək dərhal dəyişir, server xəta versə geri qayıdır.
      toggleWish: async (id) => {
        const before = get().wishlist;
        const added = !before.includes(id);
        set({ wishlist: added ? [id, ...before] : before.filter((x) => x !== id) });
        if (get().owner) {
          try {
            await api("/api/wishlist", { method: added ? "PUT" : "DELETE", body: { productId: id } });
          } catch (error) {
            set({ wishlist: before });
            throw error;
          }
        }
        return added;
      },
      toggleCompare: (id) => {
        const { compare } = get();
        if (compare.includes(id)) {
          set({ compare: compare.filter((x) => x !== id) });
          return "removed";
        }
        if (compare.length >= COMPARE_MAX) return "full";
        set({ compare: [...compare, id] });
        return "added";
      },
      clearCompare: () => set({ compare: [] }),
      sync: async (userId) => {
        const { owner, wishlist } = get();
        if (!userId) {
          if (owner) set({ owner: null, wishlist: [] });
          return;
        }
        // Qonaq siyahısı ilk girişdə hesaba birləşdirilir.
        const merge = owner === null ? wishlist : [];
        const { ids } = await api<{ ids: string[] }>("/api/wishlist", {
          method: "POST",
          body: { ids: merge },
        });
        set({ owner: userId, wishlist: ids });
      },
    }),
    { name: "gs-lists", version: 1 },
  ),
);

const EMPTY: string[] = [];
export function useWishlist() {
  const ids = useLists((s) => s.wishlist);
  return useHydrated() ? ids : EMPTY;
}
export function useCompare() {
  const ids = useLists((s) => s.compare);
  return useHydrated() ? ids : EMPTY;
}
