import {redirect} from "next/navigation";
import {createClient,hasSupabase} from "./supabase/server";

export type StaffRole="admin"|"editor"|"verifier";
export async function requireStaff(allowed:readonly StaffRole[]=["admin","editor","verifier"]){
  if(!hasSupabase())redirect("/admin/login");
  const db=await createClient();
  const{data:{user}}=await db.auth.getUser();
  if(!user)redirect("/admin/login");
  const{data:profile}=await db.from("profiles").select("id,full_name,role,active").eq("id",user.id).single();
  if(!profile?.active)redirect("/admin/login");
  const typed=profile as {id:string;full_name:string;role:StaffRole;active:boolean};
  if(!allowed.includes(typed.role))throw new Error("FORBIDDEN");
  return{db,user,profile:typed};
}
