import {Page} from "@/components/site";
import {getCenters} from "@/lib/data";
import {pending} from "@/lib/utils";

export default async function Needs(){
  const centers=await getCenters();
  const map=new Map<string,{name:string;icon:string;count:number}>();
  centers.forEach(c=>c.center_needs.filter(n=>pending(n.status)).forEach(n=>{if(!n.category)return;const old=map.get(n.category.slug);map.set(n.category.slug,{name:n.category.name,icon:n.category.icon,count:(old?.count||0)+1})}));
  const items=[...map.entries()].sort((a,b)=>b[1].count-a[1].count);
  return <Page><section className="bg-[#17352c] py-14 text-white"><div className="shell"><p className="eyebrow !text-[#9be0c4]">Panorama general</p><h1 className="mt-2 text-4xl font-black">Lo que más se necesita ahora</h1><p className="mt-3 max-w-2xl text-[#dcebe5]">Resumen de necesidades activas informadas por los centros verificados.</p></div></section><div className="shell mt-8 grid gap-4 md:grid-cols-2">{items.map(([slug,x])=><article className="card p-6" key={slug}><span className="text-3xl" aria-hidden>{x.icon}</span><h2 className="mt-2 text-xl font-black">{x.name}</h2><p className="mt-1 text-sm text-slate-600">{x.count} {x.count===1?"centro la necesita":"centros la necesitan"}.</p></article>)}</div></Page>;
}
