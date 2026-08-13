import "server-only";
import {createHash} from "node:crypto";
import {headers} from "next/headers";
import {createPublicClient} from "@/lib/supabase/server";

export async function clientKey(purpose:string){
  const h=await headers();
  const forwarded=h.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip=forwarded||h.get("x-real-ip")||"unknown";
  const agent=(h.get("user-agent")||"unknown").slice(0,200);
  const secret=process.env.RATE_LIMIT_SECRET||process.env.NEXT_PUBLIC_SUPABASE_URL||"local";
  return createHash("sha256").update(`${purpose}:${ip}:${agent}:${secret}`).digest("hex");
}

export async function consumeRateLimit(bucket:string,key:string,limit:number,windowSeconds:number){
  const{data,error}=await createPublicClient().rpc("consume_rate_limit",{p_bucket:bucket,p_client_key:key,p_limit:limit,p_window_seconds:windowSeconds});
  if(error)throw new Error("No se pudo comprobar el límite de solicitudes.");
  return Boolean(data);
}
