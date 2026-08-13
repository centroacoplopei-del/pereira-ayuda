import {cacheLife,cacheTag} from "next/cache";
import {cache} from "react";
import {DEMO_CENTERS} from "./demo-data";
import {createPublicClient,hasSupabase} from "./supabase/server";
import type {Center} from "@/types/database";

const PUBLIC_CENTER_COLUMNS="id,slug,name,description,type,status,address,neighborhood,city,department,latitude,longitude,location_reference,opening_hours,contact_name,contact_phone,contact_public,notes,verified,active,updated_at,last_verified_at,center_needs(id,title,description,status,quantity_needed,unit,category:categories(slug,name,icon))";
const rank={critical:0,urgent:1,needs_support:2,stable:3,inactive:4};

async function queryCenters():Promise<Center[]>{
  "use cache";
  cacheLife({stale:30,revalidate:60,expire:300});
  cacheTag("centers","needs","categories","public-stats");
  if(!hasSupabase())return DEMO_CENTERS;
  const{data,error}=await createPublicClient().from("centers").select(PUBLIC_CENTER_COLUMNS).order("last_verified_at",{ascending:false});
  if(error)throw new Error("No fue posible consultar los centros públicos.",{cause:error});
  return (data as unknown as Center[]).sort((a,b)=>rank[a.status]-rank[b.status]);
}

async function queryCenter(slug:string):Promise<Center|null>{
  "use cache";
  cacheLife({stale:30,revalidate:60,expire:300});
  cacheTag("centers","needs","categories",`center:${slug}`);
  if(!hasSupabase())return DEMO_CENTERS.find(c=>c.slug===slug)||null;
  const{data,error}=await createPublicClient().from("centers").select(PUBLIC_CENTER_COLUMNS).eq("slug",slug).maybeSingle();
  if(error)throw new Error("No fue posible consultar el centro público.",{cause:error});
  return data as unknown as Center|null;
}

export const getCenters=cache(queryCenters);
export const getCenter=cache(queryCenter);
