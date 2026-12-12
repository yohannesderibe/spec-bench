// Demonstration data only: not manufacturer specifications or prices.
export type CategoryId = "sw" | "lap" | "ev" | "srv" | "fw";
export type Rule = "h" | "l" | "i"; // higher is better, lower is better, informational
export type Value = number | string | null;
export type Spec = [group: string, name: string, unit: string, rule: Rule];
export type Category = [label: string, specs: Spec[]];
type Row = [CategoryId, string, string, number, Value[]];
export interface Product { id: number; cat: CategoryId; brand: string; name: string; price: number; v: Value[]; url?: string; custom?: boolean; removed?: boolean }

export const categories: Record<CategoryId, Category> = {
sw:["Switches",[["Ports","Access ports","","h"],["Ports","10G uplinks","","h"],["Performance","Switching capacity","Gbps","h"],["Performance","Forwarding rate","Mpps","h"],["Power","PoE budget","W","h"],["Features","Layer 3","","i"],["Support","Warranty","years","h"]]],
lap:["Laptops",[["Processor","CPU cores","","h"],["Memory","RAM","GB","h"],["Storage","SSD","GB","h"],["Display","Screen size","in","i"],["Battery","Battery","Wh","h"],["Physical","Weight","kg","l"],["Support","Warranty","years","h"]]],
ev:["Electric vehicles",[["Battery","Capacity","kWh","h"],["Performance","Motor power","kW","h"],["Performance","0–100 km/h","s","l"],["Range","Rated range","km","h"],["Charging","DC peak","kW","h"],["Interior","Seats","","i"],["Support","Warranty","years","h"]]],
srv:["Servers",[["Compute","CPU sockets","","h"],["Compute","Max memory","TB","h"],["Storage","Drive bays","","h"],["Physical","Height","U","i"],["Power","PSU rating","W","i"],["Support","Warranty","years","h"]]],
fw:["Firewalls",[["Performance","Firewall throughput","Gbps","h"],["Performance","Threat protection","Gbps","h"],["Performance","VPN throughput","Gbps","h"],["Ports","Interfaces","","h"],["Power","Power draw","W","l"],["Support","Warranty","years","h"]]]};
const rows: Row[] = [
["sw","Cisco","Demo C48P",4200,[48,4,176,130,740,"Basic",1]],["sw","Huawei","Demo S48P",3100,[48,4,176,132,380,"Full",1]],["sw","HPE Aruba","Demo A24P",2400,[24,4,128,95,370,"Basic",5]],["sw","Juniper","Demo J48",3800,[48,4,176,null,740,"Full",3]],["sw","Fortinet","Demo F24",1800,[24,4,128,204,null,"Basic",5]],
["lap","Dell","Demo Pro 14",1400,[12,16,512,14,64,1.4,3]],["lap","HP","Demo Elite 14",1500,[10,32,1000,14,59,1.35,3]],["lap","Lenovo","Demo Think 16",1900,[16,32,1000,16,90,2.1,3]],["lap","Apple","Demo Air 13",1200,[8,16,256,13.6,52,1.24,1]],["lap","ASUS","Demo Zen 14",1100,[14,16,1000,14,75,1.28,2]],
["ev","BYD","Demo Sedan",33000,[82,230,5.9,570,150,5,6]],["ev","Tesla","Demo Compact",39000,[75,208,6.1,510,250,5,4]],["ev","Volkswagen","Demo Cross",41000,[77,210,6.7,520,135,5,3]],["ev","Toyota","Demo SUV",42000,[71,160,7.5,450,150,5,3]],["ev","Changan","Demo City",24000,[58,160,7.3,430,90,5,5]],
["srv","Dell","Demo Edge 2U",7800,[2,8,24,2,1100,3]],["srv","HPE","Demo Liant 2U",8100,[2,8,24,2,1000,3]],["srv","Lenovo","Demo System 1U",5200,[2,4,10,1,750,3]],
["fw","Fortinet","Demo Gate 100",2600,[20,1.6,11,22,39,1]],["fw","Cisco","Demo Fire 1100",3400,[5,2.3,1.2,12,55,1]],["fw","Juniper","Demo SRX 300",1500,[5,null,1,16,45,1]]
];
export const products: Product[] = rows.map(([cat, brand, name, price, v], id) => ({ id, cat, brand, name, price, v }));
