import * as XLSX from "xlsx";
import { categories, products, Product, Value } from "./data";

export const fmt = (v: Value, unit = "") => (v == null ? "Not available" : unit ? `${v} ${unit}` : String(v));
export const byId = (ids: number[]) => ids.map((i) => products[i]).filter((p) => p && !p.removed);

export function table(list: Product[]) {
  return [
    ["Specification", ...list.map((p) => `${p.brand} ${p.name}`)],
    ["Price (USD)", ...list.map((p) => p.price)],
    ...categories[list[0].cat][1].map((s, i) => [s[2] ? `${s[1]} (${s[2]})` : s[1], ...list.map((p) => p.v[i] ?? "Not available")]),
    ["Note", "Demonstration data"],
  ];
}
/** Each numeric spec with a rule scores 0–100 against the best selected value; missing scores 0. */
export function score(p: Product, list: Product[], weights: Record<string, number>) {
  let total = 0, weight = 0;
  [["General", "Price", "USD", "l"], ...categories[p.cat][1]].forEach(([group, , , rule], i) => {
    if (rule === "i") return;
    const get = (x: Product) => (i ? x.v[i - 1] : x.price) as number | null;
    const all = list.map(get).filter((n): n is number => n != null);
    const own = get(p), w = weights[group] ?? 1;
    weight += w;
    if (own != null) total += w * (rule === "h" ? own / (Math.max(...all) || own || 1) + (Math.max(...all) ? 0 : 1) : Math.min(...all) / own) * 100;
  });
  return weight ? Math.round(total / weight) : 0;
}
export async function download(list: Product[], type: "csv" | "xlsx") {
  const sheet = XLSX.utils.aoa_to_sheet(table(list));
  sheet["!cols"] = [{ wch: 30 }, ...list.map(() => ({ wch: 24 }))];
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "Comparison");
  const data = type === "csv"
    ? new Blob(["\ufeff" + XLSX.utils.sheet_to_csv(sheet)], { type: "text/csv" })
    : new Blob([XLSX.write(book, { type: "array", bookType: "xlsx" })]);
  const filename = `specbench-${list[0].cat}-comparison.${type}`;
  const host = (window as any).claude;
  if (host) return (await host.use("downloads"))?.save({ filename, data });
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(data), download: filename });
  a.click();
  URL.revokeObjectURL(a.href);
}
