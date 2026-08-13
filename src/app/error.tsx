"use client";

export default function ErrorPage({reset}:{error:Error&{digest?:string};reset:()=>void}){
  return <main className="grid min-h-[70vh] place-items-center p-6"><section className="card max-w-xl p-8 text-center"><p className="eyebrow">Servicio temporalmente limitado</p><h1 className="mt-2 text-3xl font-black">No pudimos comprobar nuevas actualizaciones</h1><p className="mt-3 text-slate-600">La información no se pudo cargar en este momento. Espera un instante y vuelve a intentarlo. Para decisiones urgentes, consulta los canales oficiales.</p><button className="btn btn-primary mt-6" onClick={reset}>Intentar nuevamente</button></section></main>;
}
