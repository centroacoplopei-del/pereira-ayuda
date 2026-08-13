-- Preparación para producción: limitación durable, privilegios explícitos e índices de consultas reales.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table private.rate_limits (
  bucket text not null,
  client_key text not null,
  window_started_at timestamptz not null default now(),
  hits integer not null default 1 check (hits > 0),
  primary key (bucket, client_key)
);

create index rate_limits_window_idx on private.rate_limits(window_started_at);

create or replace function public.consume_rate_limit(
  p_bucket text,
  p_client_key text,
  p_limit integer,
  p_window_seconds integer
) returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_hits integer;
begin
  if p_bucket !~ '^[a-z0-9-]{1,40}$'
    or p_client_key !~ '^[a-f0-9]{64}$'
    or p_limit not between 1 and 100
    or p_window_seconds not between 60 and 86400 then
    return false;
  end if;

  insert into private.rate_limits as limits(bucket,client_key,window_started_at,hits)
  values(p_bucket,p_client_key,now(),1)
  on conflict(bucket,client_key) do update set
    window_started_at=case when limits.window_started_at <= now()-make_interval(secs=>p_window_seconds) then now() else limits.window_started_at end,
    hits=case when limits.window_started_at <= now()-make_interval(secs=>p_window_seconds) then 1 else limits.hits+1 end
  returning hits into current_hits;

  return current_hits <= p_limit;
end;
$$;

revoke all on function public.consume_rate_limit(text,text,integer,integer) from public;
grant execute on function public.consume_rate_limit(text,text,integer,integer) to anon, authenticated;

-- Evita reevaluar auth.uid() por cada fila del perfil.
drop policy if exists profiles_self on public.profiles;
create policy profiles_self on public.profiles for select to authenticated using(id=(select auth.uid()));

-- Privilegios de Data API explícitos y mínimos; RLS continúa siendo la segunda barrera.
revoke all on all tables in schema public from anon, authenticated;
grant select on public.centers_public, public.categories, public.center_needs, public.announcements to anon;
grant select(id,slug,name,description,type,status,address,neighborhood,city,department,latitude,longitude,location_reference,opening_hours,contact_name,contact_phone,contact_public,notes,verified,active,updated_at,last_verified_at) on public.centers to anon;
grant insert on public.citizen_reports, public.center_submissions to anon;

grant select,insert,update,delete on public.profiles,public.centers,public.categories,public.center_needs,public.announcements to authenticated;
grant select,insert,update on public.citizen_reports,public.center_submissions to authenticated;
grant select on public.audit_logs,public.centers_public to authenticated;

-- Índices alineados con filtros/orden de portada, panel y moderación.
create index if not exists centers_public_status_verified_idx on public.centers(status,last_verified_at desc) where active and verified;
create index if not exists center_needs_center_status_idx on public.center_needs(center_id,status);
create index if not exists citizen_reports_status_created_idx on public.citizen_reports(status,created_at desc);
create index if not exists center_submissions_status_created_idx on public.center_submissions(status,created_at desc);
create index if not exists center_needs_updated_by_idx on public.center_needs(updated_by);
create index if not exists citizen_reports_reviewed_by_idx on public.citizen_reports(reviewed_by);
create index if not exists center_submissions_reviewed_by_idx on public.center_submissions(reviewed_by);
create index if not exists announcements_created_by_idx on public.announcements(created_by);
create index if not exists audit_logs_user_id_idx on public.audit_logs(user_id);

comment on function public.consume_rate_limit(text,text,integer,integer) is 'Contador atómico de abuso para acciones del servidor; la clave recibida debe ser un hash no reversible.';
