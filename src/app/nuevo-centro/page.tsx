import {Page} from "@/components/site";
import {CenterSubmissionForm} from "@/components/public-form";
import {getCenters} from "@/lib/data";

export default async function NewCenter(){
  const centers=await getCenters();
  const options=centers.map(({id,name,type,address,neighborhood})=>({id,name,type,address,neighborhood}));
  return <Page><div className="shell max-w-2xl py-10"><div className="card p-5 sm:p-8"><p className="eyebrow">Colaboración ciudadana</p><h1 className="mt-2 text-3xl font-black">Agregar o actualizar un centro</h1><p className="mt-3 text-sm leading-6 text-slate-600">Empieza escribiendo el nombre. Si el centro ya existe, selecciónalo para enviar una actualización; si no aparece, continúa para proponer uno nuevo.</p><div className="mt-7"><CenterSubmissionForm centers={options}/></div></div></div></Page>;
}
