"use server";
import {redirect} from "next/navigation";
import {updateTag} from "next/cache";
import {createClient,hasSupabase} from "@/lib/supabase/server";
import {requireStaff} from "@/lib/auth";
import {clientKey,consumeRateLimit} from "@/lib/rate-limit";
import {TRAFFIC_CONFIG} from "@/lib/config";
import {centerCreateSchema,centerIdSchema,centerStatusSchema,needStatusSchema,reportSchema,submissionSchema} from "@/lib/validation";

const value=(f:FormData,k:string)=>String(f.get(k)||"");
const publicTags=(slug?:string)=>{updateTag("centers");updateTag("needs");updateTag("public-stats");if(slug)updateTag(`center:${slug}`)};

export async function submitReport(_:unknown,f:FormData){
  if(!hasSupabase())return{ok:false,message:"Configura Supabase para enviar reportes."};
  const parsed=reportSchema.safeParse({center_id:value(f,"center_id")||null,report_type:value(f,"report_type"),description:value(f,"description"),reporter_name:value(f,"reporter_name")||undefined,reporter_phone:value(f,"reporter_phone")||undefined,website:value(f,"website")});
  if(!parsed.success)return{ok:false,message:"Revisa los campos e intenta nuevamente."};
  const key=await clientKey("citizen-report");
  if(!await consumeRateLimit("citizen-report",key,TRAFFIC_CONFIG.publicFormLimit,TRAFFIC_CONFIG.publicFormWindowSeconds))return{ok:false,message:"Recibimos varios envíos desde tu conexión. Espera unos minutos e intenta nuevamente."};
  const{website,...payload}=parsed.data;void website;
  const db=await createClient();
  const{error}=await db.from("citizen_reports").insert(payload);
  return error?{ok:false,message:"No pudimos guardar el reporte. Intenta nuevamente."}:{ok:true,message:"Reporte recibido. Será revisado antes de modificar la información pública."};
}

export async function submitCenter(_:unknown,f:FormData){
  if(!hasSupabase())return{ok:false,message:"Configura Supabase para enviar propuestas."};
  const raw=Object.fromEntries(["existing_center_id","name","type","address","neighborhood","location_reference","contact_name","contact_phone","needs_known","description","source","website"].map(k=>[k,value(f,k)||undefined]));
  const parsed=submissionSchema.safeParse(raw);
  if(!parsed.success)return{ok:false,message:"Revisa los campos e intenta nuevamente."};
  const key=await clientKey("center-submission");
  if(!await consumeRateLimit("center-submission",key,3,TRAFFIC_CONFIG.publicFormWindowSeconds))return{ok:false,message:"Recibimos varias propuestas desde tu conexión. Espera unos minutos e intenta nuevamente."};
  const{website,existing_center_id,...payload}=parsed.data;void website;
  const db=await createClient();
  if(existing_center_id){
    const{data:center}=await db.from("centers").select("id,name").eq("id",existing_center_id).eq("active",true).eq("verified",true).maybeSingle();
    if(!center)return{ok:false,message:"No encontramos ese centro. Borra la selección e intenta registrarlo como nuevo."};
    const description=[`Propuesta de actualización para ${center.name}.`,`Tipo: ${payload.type}.`,`Dirección: ${payload.address}. Barrio/sector: ${payload.neighborhood}.`,payload.location_reference&&`Referencia: ${payload.location_reference}.`,`Necesidades informadas: ${payload.needs_known}.`,`Detalle: ${payload.description}.`,`Fuente: ${payload.source}.`].filter(Boolean).join("\n");
    const{error}=await db.from("citizen_reports").insert({center_id:center.id,report_type:"other",description:description.slice(0,2000),reporter_name:payload.contact_name||null,reporter_phone:payload.contact_phone||null});
    return error?{ok:false,message:"No pudimos guardar la actualización."}:{ok:true,message:"Actualización recibida. La revisaremos antes de cambiar la información pública."};
  }
  const{error}=await db.from("center_submissions").insert(payload);
  return error?{ok:false,message:"No pudimos guardar la propuesta."}:{ok:true,message:"Nuevo centro recibido. No será público hasta que un administrador lo verifique."};
}

export async function login(_:unknown,f:FormData){
  if(!hasSupabase())return{ok:false,message:"Primero configura Supabase."};
  const email=value(f,"email").trim().toLowerCase();const password=value(f,"password");
  if(email.length>254||password.length>200)return{ok:false,message:"Correo o contraseña incorrectos."};
  const key=await clientKey(`login:${email}`);
  if(!await consumeRateLimit("admin-login",key,TRAFFIC_CONFIG.loginLimit,TRAFFIC_CONFIG.loginWindowSeconds))return{ok:false,message:"Demasiados intentos. Espera unos minutos antes de volver a intentar."};
  const db=await createClient();const{error}=await db.auth.signInWithPassword({email,password});
  if(error)return{ok:false,message:"Correo o contraseña incorrectos."};
  redirect("/admin");
}

export async function logout(){const db=await createClient();await db.auth.signOut();redirect("/")}

export async function verifyCenter(f:FormData){
  const parsed=centerIdSchema.safeParse(value(f,"id"));if(!parsed.success)return;
  const{db,user}=await requireStaff();
  const{data,error}=await db.from("centers").update({last_verified_at:new Date().toISOString(),last_verified_by:user.id,verified:true}).eq("id",parsed.data).select("slug").single();
  if(error)throw new Error("No se pudo verificar el centro.");publicTags(data.slug);
}

export async function updateCenterStatus(f:FormData){
  const id=centerIdSchema.safeParse(value(f,"id"));const status=centerStatusSchema.safeParse(value(f,"status"));if(!id.success||!status.success)return;
  const{db}=await requireStaff();const{data,error}=await db.from("centers").update({status:status.data}).eq("id",id.data).select("slug").single();
  if(error)throw new Error("No se pudo actualizar el estado.");publicTags(data.slug);
}

export async function updateNeedStatus(f:FormData){
  const id=centerIdSchema.safeParse(value(f,"need_id"));const status=needStatusSchema.safeParse(value(f,"status"));if(!id.success||!status.success)return;
  const{db,user}=await requireStaff();const{data,error}=await db.from("center_needs").update({status:status.data,updated_by:user.id}).eq("id",id.data).select("center:centers(slug)").single();
  if(error)throw new Error("No se pudo actualizar la necesidad.");publicTags((data.center as unknown as {slug:string}|null)?.slug);
}

export async function createCenter(f:FormData){
  const parsed=centerCreateSchema.safeParse({name:value(f,"name"),slug:value(f,"slug"),type:value(f,"type"),address:value(f,"address"),neighborhood:value(f,"neighborhood"),status:value(f,"status"),description:value(f,"description")||undefined});
  if(!parsed.success)return;
  const{db,user}=await requireStaff(["admin","editor"]);
  const{data,error}=await db.from("centers").insert({...parsed.data,description:parsed.data.description||null,created_by:user.id,verified:false}).select("id").single();
  if(error)throw new Error("No se pudo crear el centro.");updateTag("centers");redirect(`/admin/actualizar/${data.id}`);
}
