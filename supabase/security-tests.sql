-- Ejecutar en un proyecto de pruebas después de la migración.
-- El dashboard SQL corre como postgres y no simula anon por defecto: usamos SET ROLE.
begin;
set local role anon;
-- 1-3: deben fallar por RLS/permisos (ejecutar individualmente si se desea observar cada error).
-- insert into public.centers(slug,name,type,address,neighborhood) values('ataque','Ataque','x','x','x');
-- update public.centers set name='Ataque';
-- delete from public.centers;
-- 4-5: deben fallar.
-- select * from public.citizen_reports;
-- select * from public.audit_logs;
-- 6: debe funcionar (use un center_id público real o null).
insert into public.citizen_reports(center_id,report_type,description) values(null,'other','Reporte válido de prueba con más de diez caracteres.');
rollback;
-- 7-9: crear usuarios de prueba y profiles admin/editor/verifier. Autenticar cada JWT desde un cliente Supabase.
-- admin: UPDATE centers permitido; editor: INSERT/UPDATE permitido, DELETE denegado;
-- verifier: UPDATE centers/needs permitido, INSERT/DELETE centers y usuarios denegado.
-- 10: npm run build && rg "SUPABASE_SERVICE_ROLE_KEY|service_role" .next/static debe devolver 0 coincidencias.
