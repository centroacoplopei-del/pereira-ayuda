import Link from "next/link";
import {ArrowRight,Landmark} from "lucide-react";
import {Page} from "@/components/site";
import {CentersBrowser} from "@/components/centers-browser";
import {getCenters} from "@/lib/data";
import {hasSupabase} from "@/lib/supabase/server";
import {APP_CONFIG} from "@/lib/config";

export default async function Home({searchParams}:{searchParams:Promise<{categoria?:string}>}){
  const[centers,query]=await Promise.all([getCenters(),searchParams]);
  return <Page>
    <section className="bg-[#17352c] pb-20 pt-14 text-white sm:pb-24 sm:pt-20"><div className="shell"><p className="eyebrow !text-[#9be0c4]">Información clara. Ayuda oportuna.</p><h1 className="mt-3 max-w-3xl text-4xl font-black tracking-tight sm:text-6xl">Ayuda donde más se necesita.</h1><p className="mt-5 max-w-2xl text-lg leading-8 text-[#dcebe5]">Encuentra centros de acopio y lugares que necesitan ayuda. Consulta qué necesitan, dónde están y cuál es su nivel de prioridad.</p></div></section>
    <div className="shell">
      <CentersBrowser centers={centers} demo={!hasSupabase()} initialCategory={query.categoria}/>
      <section className="mt-14 grid gap-4 md:grid-cols-2">
        <Link href="/necesidades" className="card group p-6"><p className="eyebrow">Ayuda por producto</p><h2 className="mt-2 text-2xl font-black">Lo que más se necesita ahora</h2><p className="mt-2 text-slate-600">Descubre dónde llevar lo que tienes disponible.</p><span className="mt-5 inline-flex items-center gap-2 font-bold text-[#176b50]">Ver necesidades <ArrowRight size={18}/></span></Link>
        <div className="card p-6"><p className="eyebrow flex items-center gap-2"><Landmark size={15}/> Información oficial</p><p className="mt-3 text-sm leading-6 text-slate-600">Esta plataforma no reemplaza las instrucciones de las autoridades. Consulta siempre los canales oficiales.</p>{APP_CONFIG.officialLinks.map(x=><a key={x.href} className="mt-4 inline-block font-bold text-[#176b50] underline" href={x.href} target="_blank" rel="noreferrer">{x.label}</a>)}</div>
      </section>
    </div>
  </Page>;
}
