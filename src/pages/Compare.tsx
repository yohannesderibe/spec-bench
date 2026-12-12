import { Fragment, useState } from "react";
import { getCoreRowModel, getFilteredRowModel, useReactTable } from "@tanstack/react-table";
import { categories, products, Spec, Value } from "../data";
import { byId, download, fmt, score } from "../lib";

export default function Compare({ sel, setSel, toggle, onSave }: { sel: number[]; setSel: (v: number[]) => void; toggle: (id: number) => void; onSave: (name: string) => void }) {
  const specs: Spec[] = sel.length ? [["General", "Price", "USD", "l"], ...categories[products[sel[0]].cat][1]] : [];
  const [hide, setHide] = useState(false);
  const [q, setQ] = useState("");
  const [name, setName] = useState("");
  const [shut, setShut] = useState<Record<string, boolean>>({});
  const [weights, setWeights] = useState<Record<string, number>>({});
  const list = byId(sel);
  const cat = list[0]?.cat;
  const picker = sel.length < 5 && (
    <div className="bar no"><select value="" onChange={(e) => toggle(+e.target.value)}><option value="">Add a product</option>
      {products.filter((p) => !p.removed && (!cat || p.cat === cat) && !sel.includes(p.id)).map((p) => <option key={p.id} value={p.id}>{p.brand} {p.name}</option>)}</select></div>
  );
  const table = useReactTable({
    data: specs.map((spec, i) => ({ spec, vals: list.map((p) => (i ? p.v[i - 1] : p.price)) })),
    columns: [{ id: "name", accessorFn: (r: { spec: Spec; vals: Value[] }) => r.spec[1] }],
    state: { globalFilter: q }, globalFilterFn: "includesString",
    getCoreRowModel: getCoreRowModel(), getFilteredRowModel: getFilteredRowModel(),
  });
  if (list.length < 2) return <><h2>Comparison studio</h2><p>Select at least two products from one category. {list.map((p) => `${p.brand} ${p.name} selected.`)}</p>{picker}</>;

  const groups = [...new Set(specs.map((s) => s[0]))];
  const scores = list.map((p) => score(p, list, weights));
  return <>
    <h2>{categories[cat][0]} comparison</h2>
    <div className="bar">
      <button className={hide ? "on" : ""} onClick={() => setHide(!hide)}>Hide identical</button>
      <input placeholder="Find a specification" value={q} onChange={(e) => setQ(e.target.value)} />
      <input placeholder="Comparison name" value={name} onChange={(e) => setName(e.target.value)} />
      <button onClick={() => onSave(name.trim() || "Untitled comparison")}>Save</button>
      <button onClick={() => download(list, "csv")?.catch(() => {})}>Export CSV</button>
      <button onClick={() => download(list, "xlsx")?.catch(() => {})}>Export Excel</button>
      <button onClick={() => setSel([])}>Clear</button>
    </div>
    <div className="wrap"><table>
      <thead><tr><th>Specification</th>{list.map((p, i) => <th key={p.id}>{p.brand}<br />{p.name}<div className="no"><button disabled={!i} onClick={() => { const n = [...sel]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; setSel(n); }}>←</button> <button onClick={() => toggle(p.id)}>Remove</button></div></th>)}</tr></thead>
      <tbody>
        {groups.map((g) => <Fragment key={g}>
          <tr className="g"><th colSpan={list.length + 1} tabIndex={0} onClick={() => setShut({ ...shut, [g]: !shut[g] })} onKeyDown={(e) => e.key === "Enter" && setShut({ ...shut, [g]: !shut[g] })}>{shut[g] ? "▸" : "▾"} {g}</th></tr>
          {!shut[g] && table.getRowModel().rows.map(({ original: { spec: s, vals } }) => {
            const same = vals.every((v) => v === vals[0]);
            if (s[0] !== g || (hide && same)) return null;
            const nums = vals.filter((v): v is number => typeof v === "number");
            const best = s[3] === "h" ? Math.max(...nums) : s[3] === "l" ? Math.min(...nums) : null;
            return <tr key={s[1]}><th>{s[1]}</th>{vals.map((v, j) => <td key={j} className={same ? "" : v === best ? "best" : "diff"}>{fmt(v, s[2])}{!same && v === best ? " ✓" : ""}</td>)}</tr>;
          })}
        </Fragment>)}
        <tr><th>Weighted score</th>{scores.map((n, i) => <td key={i} className={n === Math.max(...scores) ? "best" : ""}>{n} / 100{n === Math.max(...scores) ? " (recommended)" : ""}</td>)}</tr>
      </tbody>
    </table></div>
    <p className="mute">Scores come from the demonstration data and your weights, not from any certification.</p>
    <div className="bar no">{groups.map((g) => <label key={g}>{g} {weights[g] ?? 1}<br /><input type="range" min="0" max="5" value={weights[g] ?? 1} onChange={(e) => setWeights({ ...weights, [g]: +e.target.value })} /></label>)}</div>
    {picker}
  </>;
}
