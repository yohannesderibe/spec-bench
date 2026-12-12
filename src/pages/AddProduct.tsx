import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { categories, products, CategoryId } from "../data";
import { addProduct } from "../store";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";

export default function AddProduct() {
  const navigate = useNavigate();
  const [cat, setCat] = useState<CategoryId>("sw");
  const [data, setData] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const specs = categories[cat][1];
  const isText = (i: number) => typeof products.find((p) => p.cat === cat)?.v[i] === "string";
  const field = (key: string, label: string, type = "text", hint = "") => (
    <label className="field" key={key}>{label}
      <input type={type} min="0" step="any" placeholder={hint} value={data[key] ?? ""} onChange={(e) => setData({ ...data, [key]: e.target.value })} />
    </label>
  );
  const submit = () => {
    const get = (k: string) => (data[k] ?? "").trim();
    const missing = ["brand", "name", "price", ...specs.map((s) => s[1])].filter((k) => !get(k));
    if (missing.length) return setError(`Fill in: ${missing.map((k) => (k === "name" ? "model" : k)).join(", ")}`);
    const bad = specs.some((s, i) => !isText(i) && (!(Number(get(s[1])) >= 0) || (s[3] === "l" && Number(get(s[1])) === 0)));
    if (bad || !(Number(get("price")) > 0)) return setError("Numbers must be positive. Price and lower-is-better values cannot be zero.");
    if (get("url") && !get("url").startsWith("https://")) return setError("The datasheet link must start with https://");
    const id = addProduct({ cat, brand: get("brand"), name: get("name"), price: Number(get("price")), url: get("url"), v: specs.map((s, i) => (isText(i) ? get(s[1]) : Number(get(s[1]))) ) });
    navigate(`/product/${id}`);
  };
  return <>
    <h2>Add a product</h2>
    <Card className="flex flex-col gap-4">
      <label className="field">Category
        <select value={cat} onChange={(e) => { setCat(e.target.value as CategoryId); setData({}); setError(""); }}>{Object.entries(categories).map(([k, c]) => <option key={k} value={k}>{c[0]}</option>)}</select>
      </label>
      <div className="grid">{field("brand", "Brand")}{field("name", "Model")}{field("price", "Price (USD)", "number")}{field("url", "Datasheet link (optional)", "url", "https://")}</div>
      <h3 className="font-semibold">{categories[cat][0]} specifications</h3>
      <div className="grid">{specs.map((s, i) => field(s[1], s[2] ? `${s[1]} (${s[2]})` : s[1], isText(i) ? "text" : "number"))}</div>
      {error && <p role="alert">{error}</p>}
      <div><Button onClick={submit}>Add product</Button></div>
    </Card>
  </>;
}
