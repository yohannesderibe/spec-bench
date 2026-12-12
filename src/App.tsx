import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { categories, products, CategoryId, Product } from "./data";
import { byId, fmt } from "./lib";
import { Bookmark, Building2, ChartPie, CirclePlus, Compass, Heart, LayoutGrid, Moon, Scale, Search, Sun } from "lucide-react";
import { addToCompare, live, useStore, Saved } from "./store";
import AddProduct from "./pages/AddProduct";
import { icons } from "./pages/Product";
import Compare from "./pages/Compare";
import Overview from "./pages/Overview";
import ProductPage from "./pages/Product";

const pages = ["overview", "explore", "compare", "saved", "brands"] as const;

export default function App() {
  const brands = [...new Set(live().map((p) => p.brand))].sort();
  const page = useLocation().pathname.split("/")[1] || "explore";
  const navigate = useNavigate();
  const { sel, fav, recent, saved, theme } = useStore();
  const setSel = (sel: number[]) => useStore.setState({ sel });
  const setFav = (fav: number[]) => useStore.setState({ fav });
  const setSaved = (saved: Saved[]) => useStore.setState({ saved });
  const setTheme = (theme: string) => useStore.setState({ theme });
  const [f, setF] = useState({ q: "", cat: "", brand: "", max: "", sort: "name", fav: false });
  const [mins, setMins] = useState<Record<number, string>>({});
  const [more, setMore] = useState(false);
  const [msg, setMsg] = useState("");
  const [query, setQuery] = useState("");
  const palette = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); if (!palette.current?.open) palette.current?.showModal(); }
    };
    addEventListener("keydown", onKey);
    return () => { removeEventListener("keydown", onKey); };
  }, []);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);

  const go = (p: string) => navigate(`/${p}`);
  const toggle = (id: number) => {
    if (sel.includes(id)) return setSel(sel.filter((x) => x !== id));
    if (sel.length >= 5) return setMsg("Limit is five products");
    if (sel.length && products[sel[0]].cat !== products[id].cat) return setMsg("Compare products from the same category");
    setMsg("");
    addToCompare(sel, id);
  };

  const dark = theme ? theme === "dark" : matchMedia("(prefers-color-scheme:dark)").matches;
  const card = (p: Product) => {
    const Icon = icons[p.cat];
    return (
      <article className="card" key={p.id}>
        <div className="tile"><Icon size={48} strokeWidth={1.25} aria-hidden /></div>
        <span className="mute">{p.brand}, {categories[p.cat][0]}</span>
        <b className="text-lg">{p.name}</b>
        {categories[p.cat][1].slice(0, 3).map((s, i) => <span className="spec" key={s[1]}><span className="mute">{s[1]}</span>{fmt(p.v[i], s[2])}</span>)}
        <b className="text-xl">${p.price.toLocaleString("en-US")}</b>
        <div className="flex items-center gap-2">
          <button className={sel.includes(p.id) ? "on" : ""} onClick={() => toggle(p.id)}>{sel.includes(p.id) ? "Remove" : "Compare"}</button>
          <button aria-label="Favorite" aria-pressed={fav.includes(p.id)} onClick={() => setFav(fav.includes(p.id) ? fav.filter((x) => x !== p.id) : [...fav, p.id])}><Heart size={18} fill={fav.includes(p.id) ? "currentColor" : "none"} /></button>
          <Link className="ml-auto" to={`/product/${p.id}`}>Details</Link>
        </div>
      </article>
    );
  };

  const text = (p: Product) => `${p.brand} ${p.name} ${categories[p.cat][1].map((s, i) => `${s[1]} ${p.v[i]}`).join(" ")}`.toLowerCase();
  const found = live()
    .filter((p) => (!f.cat || p.cat === f.cat) && (!f.brand || p.brand === f.brand) && (!f.max || p.price <= +f.max) && (!f.fav || fav.includes(p.id))
      && Object.entries(mins).every(([i, m]) => !m || Number(p.v[+i]) >= +m) && text(p).includes(f.q.toLowerCase()))
    .sort((a, b) => (f.sort === "low" ? a.price - b.price : f.sort === "high" ? b.price - a.price : a.brand.localeCompare(b.brand)));
  const field = (k: "q" | "cat" | "brand" | "max" | "sort") => ({ value: f[k], onChange: (e: { target: { value: string } }) => { setF({ ...f, [k]: e.target.value }); if (k === "cat") setMins({}); } });

  return (
    <>
      <header>
        <b>SpecBench</b>
        <nav className="hidden lg:flex items-center gap-1">
          {pages.map((p) => <Link key={p} to={`/${p}`} className={`nav ${p === page ? "on" : ""}`}>{p[0].toUpperCase() + p.slice(1)}{p === "compare" ? ` (${sel.length})` : ""}</Link>)}
          <Link to="/add" className={`nav ${page === "add" ? "on" : ""}`}>Add product</Link>
        </nav>
        <button aria-label="Search (Ctrl K)" onClick={() => palette.current?.showModal()}><Search size={18} /></button>
        <button className="switch" role="switch" aria-checked={dark} aria-label="Dark mode" onClick={() => setTheme(dark ? "light" : "dark")}>
          <span className={dark ? "" : "on"}><Sun size={16} /></span><span className={dark ? "on" : ""}><Moon size={16} /></span>
        </button>
      </header>
      <nav className="tabs lg:hidden no" aria-label="Main">
        {more && <div className="sheet">
          <Link to="/overview" onClick={() => setMore(false)}><ChartPie size={20} />Overview</Link>
          <Link to="/saved" onClick={() => setMore(false)}><Bookmark size={20} />Saved comparisons</Link>
          <Link to="/brands" onClick={() => setMore(false)}><Building2 size={20} />Manufacturers</Link>
        </div>}
        {([["explore", "Explore", Compass], ["compare", "Compare", Scale], ["add", "Add", CirclePlus]] as const).map(([p, label, Icon]) => (
          <Link key={p} to={`/${p}`} onClick={() => setMore(false)} className={p === page ? "active" : ""}>
            <Icon size={22} />{label}{p === "compare" && sel.length > 0 && <i>{sel.length}</i>}
          </Link>
        ))}
        <button aria-expanded={more} className={["overview", "saved", "brands"].includes(page) ? "active" : ""} onClick={() => setMore(!more)}><LayoutGrid size={22} />More</button>
      </nav>
      <main>
        <p role="status">{msg}</p>
        {page === "overview" && <><Overview /><h2>Recently viewed</h2><div className="grid">{recent.length ? byId(recent).map(card) : <p>Open a product’s details to see it here.</p>}</div></>}
        {page === "add" && <AddProduct />}
        {page === "product" && <ProductPage toggle={toggle} />}
        {page === "explore" && <>
          <h2>Hardware explorer</h2>
          <div className="bar filters">
            <input placeholder="Search products or specs" {...field("q")} />
            <select {...field("cat")}><option value="">All categories</option>{Object.entries(categories).map(([k, c]) => <option key={k} value={k}>{c[0]}</option>)}</select>
            <select {...field("brand")}><option value="">All brands</option>{brands.map((b) => <option key={b}>{b}</option>)}</select>
            <input inputMode="numeric" placeholder="Max price (USD)" {...field("max")} />
            <select {...field("sort")}><option value="name">Sort by brand</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select>
            {f.cat && categories[f.cat as CategoryId][1].map((s, i) => s[3] === "h" && <input key={s[1]} inputMode="decimal" placeholder={`Min ${s[1].toLowerCase()}`} value={mins[i] ?? ""} onChange={(e) => setMins({ ...mins, [i]: e.target.value })} />)}
            <button className={f.fav ? "on" : ""} onClick={() => setF({ ...f, fav: !f.fav })}>Favorites only</button>
            <button onClick={() => { setF({ q: "", cat: "", brand: "", max: "", sort: f.sort, fav: false }); setMins({}); }}>Clear filters</button>
          </div>
          <p className="mute">{found.length} results</p>
          <div className="grid">{found.length ? found.map(card) : <p>No matches. Clear a filter or raise the price limit.</p>}</div>
        </>}
        {page === "compare" && <Compare sel={sel} setSel={setSel} toggle={toggle} onSave={(name) => { setSaved([...saved, { name, ids: sel }]); setMsg("Comparison saved"); }} />}
        {page === "saved" && <>
          <h2>Saved comparisons</h2>
          <div className="grid">{saved.length ? saved.map((c, i) => <div className="card" key={i}><b>{c.name}</b>{byId(c.ids).map((p) => <span key={p.id}>{p.brand} {p.name}</span>)}
            <div className="bar"><button onClick={() => { setSel(c.ids); go("compare"); }}>Open</button><button onClick={() => setSaved([...saved, { ...c, name: `${c.name} (copy)` }])}>Duplicate</button><button onClick={() => setSaved(saved.filter((_, j) => j !== i))}>Delete</button></div></div>) : <p>Nothing saved yet. Build a comparison, then select Save.</p>}</div>
        </>}
        {page === "brands" && <>
          <h2>Manufacturers</h2>
          <div className="grid">{brands.map((b) => { const list = live().filter((p) => p.brand === b); return <div className="card" key={b}><b>{b}</b><span>{list.length} products in {[...new Set(list.map((p) => categories[p.cat][0]))].join(", ")}</span><button onClick={() => { setF({ ...f, brand: b, cat: "", q: "" }); setMins({}); go("explore"); }}>View products</button></div>; })}</div>
        </>}
      </main>
      <dialog ref={palette} onClose={() => setQuery("")}>
        <input autoFocus placeholder="Jump to a product" value={query} onChange={(e) => setQuery(e.target.value)} />
        {live().filter((p) => text(p).includes(query.toLowerCase())).slice(0, 6).map((p) => <button key={p.id} onClick={() => { setF({ q: p.name, cat: "", brand: p.brand, max: "", sort: f.sort, fav: false }); setMins({}); go(`product/${p.id}`); palette.current?.close(); }}>{p.brand} {p.name}</button>)}
        <button onClick={() => palette.current?.close()}>Close</button>
      </dialog>
    </>
  );
}

