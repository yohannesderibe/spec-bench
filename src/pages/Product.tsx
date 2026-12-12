import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Car, HardDrive, Laptop, Network, ShieldCheck } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { categories, products } from "../data";
import { download, fmt } from "../lib";
import { live, removeProduct, useStore } from "../store";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";

export const icons = { sw: Network, lap: Laptop, ev: Car, srv: HardDrive, fw: ShieldCheck };
const sites: Record<string, string> = { Cisco: "cisco.com", Huawei: "huawei.com", "HPE Aruba": "arubanetworks.com", Juniper: "juniper.net", Fortinet: "fortinet.com", Dell: "dell.com", HP: "hp.com", Lenovo: "lenovo.com", Apple: "apple.com", ASUS: "asus.com", BYD: "byd.com", Tesla: "tesla.com", Volkswagen: "vw.com", Toyota: "toyota.com", Changan: "globalchangan.com", HPE: "hpe.com" };

export default function ProductPage({ toggle }: { toggle: (id: number) => void }) {
  const p = products[Number(useLocation().pathname.split("/")[2] || -1)];
  const { sel } = useStore();
  const [confirm, setConfirm] = useState(false);
  useEffect(() => { if (p) useStore.setState((s) => ({ recent: [p.id, ...s.recent.filter((x) => x !== p.id)].slice(0, 4) })); }, [p]);
  if (!p || p.removed) return <p>Product not found. <Link to="/explore">Browse products</Link></p>;
  const [label, specs] = categories[p.cat];
  const Icon = icons[p.cat];
  const peers = live().filter((x) => x.cat === p.cat);
  return <>
    <p className="mute"><Link to="/explore">Explore</Link> / {label} / {p.name}</p>
    <div className="my-3 grid gap-3 md:grid-cols-2">
      <Card className="flex min-h-56 flex-col items-center justify-center"><Icon size={110} strokeWidth={1} aria-hidden /><span className="mute">Placeholder image</span></Card>
      <Card>
        <h2>{p.brand} {p.name}</h2>
        <p className="my-2 text-2xl font-semibold">${p.price.toLocaleString("en-US")}</p>
        <p className="mute">{p.custom ? "Added by you, saved in this browser." : "Demonstration product. Not a real datasheet or quote."}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button onClick={() => toggle(p.id)}>{sel.includes(p.id) ? "Remove from comparison" : "Add to comparison"}</Button>
          <Button variant="outline" onClick={() => download([p], "xlsx")?.catch(() => {})}>Spec sheet (Excel)</Button>
          {p.url && <Button variant="outline" asChild><a href={p.url} target="_blank" rel="noreferrer">Datasheet</a></Button>}
          {p.custom && <Button variant="outline" onClick={() => (confirm ? removeProduct(p.id) : setConfirm(true))}>{confirm ? "Confirm delete" : "Delete"}</Button>}
          {sites[p.brand] && <Button variant="outline" asChild><a href={`https://www.${sites[p.brand]}`} target="_blank" rel="noreferrer">{p.brand} website</a></Button>}
        </div>
      </Card>
    </div>
    <Card><table><tbody>{specs.map((s, i) => <tr key={s[1]}><th>{s[1]}</th><td>{fmt(p.v[i], s[2])}</td></tr>)}</tbody></table></Card>
    <Card className="mt-3"><h3 className="font-semibold">Price against others in {label.toLowerCase()} (USD)</h3>
      <ResponsiveContainer width="100%" height={220}><BarChart data={peers.map((x) => ({ name: x.brand, price: x.price }))}><XAxis dataKey="name" /><YAxis /><Tooltip /><Bar dataKey="price" fill="var(--acc)" /></BarChart></ResponsiveContainer></Card>
    <h3 className="mt-3 font-semibold">Related products</h3>
    <div className="flex flex-wrap gap-2">{peers.filter((x) => x.id !== p.id).map((x) => <Button key={x.id} variant="outline" asChild><Link to={`/product/${x.id}`}>{x.brand} {x.name}</Link></Button>)}</div>
  </>;
}
