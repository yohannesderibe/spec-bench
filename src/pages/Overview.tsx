import { Bar, BarChart, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { categories, products } from "../data";
import { live, useStore } from "../store";
import { Card } from "../components/ui/card";

const colors = ["#0891b2", "#7c5cd6", "#16a34a", "#d97706", "#64748b"];
const tip = { background: "var(--panel)", border: "1px solid var(--line)", color: "var(--ink)" };

export default function Overview() {
  const { saved, compared, activity } = useStore();
  const items = live();
  const cats = Object.entries(categories).map(([k, c]) => ({ name: c[0], products: items.filter((p) => p.cat === k).length }));
  const brands = [...new Set(items.map((p) => p.brand))].map((b) => ({ name: b, products: items.filter((p) => p.brand === b).length })).sort((a, b) => b.products - a.products).slice(0, 6);
  const top = Object.entries(compared).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, n]) => ({ name: products[+id].name, times: n }));
  const days = Object.entries(activity).sort().slice(-14).map(([day, added]) => ({ name: day.slice(5), added }));
  const bars = (data: object[], key: string) => (
    <BarChart data={data} layout="vertical"><XAxis type="number" allowDecimals={false} /><YAxis type="category" dataKey="name" width={110} /><Tooltip contentStyle={tip} /><Legend /><Bar dataKey={key} fill="var(--acc)" /></BarChart>
  );
  const chart = (title: string, child: React.ReactElement, empty = false) => (
    <Card><h3 className="mb-2 font-semibold">{title}</h3>{empty ? <p className="mute">Add products to a comparison to see this chart.</p> : <ResponsiveContainer width="100%" height={240}>{child}</ResponsiveContainer>}</Card>
  );
  return <>
    <h2>Overview</h2>
    <p className="mb-3">{items.length} products, {cats.length} categories, {saved.length} saved comparisons.</p>
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {chart("Category distribution", <PieChart><Pie data={cats} dataKey="products" nameKey="name" innerRadius={50}>{cats.map((c, i) => <Cell key={c.name} fill={colors[i]} />)}</Pie><Tooltip contentStyle={tip} /><Legend /></PieChart>)}
      {chart("Popular manufacturers", bars(brands, "products"))}
      {chart("Most compared", bars(top, "times"), !top.length)}
      {chart("Comparison activity", <LineChart data={days}><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip contentStyle={tip} /><Legend /><Line dataKey="added" stroke="var(--acc)" /></LineChart>, !days.length)}
    </div>
  </>;
}
