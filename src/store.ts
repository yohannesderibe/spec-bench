import { create } from "zustand";
import { persist } from "zustand/middleware";
import { products, Product } from "./data";

export interface Saved { name: string; ids: number[] }
interface State { custom: Product[]; sel: number[]; fav: number[]; recent: number[]; saved: Saved[]; theme: string; compared: Record<number, number>; activity: Record<string, number> }

export const useStore = create<State>()(persist((): State => ({ custom: [], sel: [], fav: [], recent: [], saved: [], theme: "", compared: {}, activity: {} }), { name: "specbench" }));

export function addToCompare(sel: number[], id: number) {
  const day = new Date().toISOString().slice(0, 10);
  useStore.setState((s) => ({ sel: [...sel, id], compared: { ...s.compared, [id]: (s.compared[id] ?? 0) + 1 }, activity: { ...s.activity, [day]: (s.activity[day] ?? 0) + 1 } }));
}

// Product ids are array positions, so deleted products are flagged, never spliced out.
products.push(...useStore.getState().custom);

export function addProduct(input: Omit<Product, "id">) {
  const p: Product = { ...input, id: products.length, custom: true };
  products.push(p);
  useStore.setState((s) => ({ custom: [...s.custom, p] }));
  return p.id;
}
export function removeProduct(id: number) {
  products[id].removed = true;
  const keep = (ids: number[]) => ids.filter((x) => x !== id);
  useStore.setState((s) => ({ custom: s.custom.map((p) => (p.id === id ? { ...p, removed: true } : p)), sel: keep(s.sel), fav: keep(s.fav), recent: keep(s.recent), saved: s.saved.map((c) => ({ ...c, ids: keep(c.ids) })) }));
}
export const live = () => products.filter((p) => !p.removed);
