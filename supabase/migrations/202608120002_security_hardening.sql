-- Endurece la vista pública para ejecutar con los permisos/RLS del visitante.
create policy centers_public_read on public.centers for select to anon,authenticated using(active and verified);
alter view public.centers_public set (security_invoker=true);
grant select(id,slug,name,description,type,status,address,neighborhood,city,department,latitude,longitude,location_reference,opening_hours,contact_name,contact_phone,contact_public,notes,verified,active,updated_at,last_verified_at) on public.centers to anon;
revoke execute on function public.audit_change() from public,anon,authenticated;
revoke execute on function public.current_role() from anon;
revoke execute on function public.is_staff(public.user_role[]) from anon;
create index if not exists citizen_reports_center_idx on public.citizen_reports(center_id);
create index if not exists centers_last_verified_by_idx on public.centers(last_verified_by);
create index if not exists centers_created_by_idx on public.centers(created_by);
