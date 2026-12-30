create schema if not exists privado;
create table public.perfiles(
  id uuid primary key references auth.users on delete cascade,
  nombre text not null check (char_length(btrim(nombre)) between 2 and 60),
  rol text not null check (rol in ('alumno','relator')),
  creado timestamptz not null default now());
create table public.progreso(
  user_id uuid not null default auth.uid() references public.perfiles on delete cascade,
  modulo text not null check (modulo in ('preparacion.html','modulo-1.html','modulo-2.html','modulo-3.html','modulo-4.html','modulo-5.html','practica.html')),
  puntaje numeric(4,3) check (puntaje between 0 and 1),
  actualizado timestamptz not null default now(),
  primary key(user_id,modulo));
create table public.avisos(
  id bigint generated always as identity primary key,
  texto text not null check (char_length(btrim(texto)) between 1 and 300),
  autor uuid default auth.uid() references public.perfiles on delete set null,
  creado timestamptz not null default now());
create index on public.avisos(autor);
-- solo la función "cuenta" (service_role) lee los códigos
create table public.codigos(hash text primary key, rol text not null check (rol in ('alumno','relator')));

create function privado.es_relator() returns boolean language sql stable security definer set search_path='' as
$$ select exists(select 1 from public.perfiles where id=(select auth.uid()) and rol='relator') $$;
create function privado.tiene_perfil() returns boolean language sql stable security definer set search_path='' as
$$ select exists(select 1 from public.perfiles where id=(select auth.uid())) $$;
revoke all on function privado.es_relator(), privado.tiene_perfil() from public;
grant usage on schema privado to authenticated;
grant execute on function privado.es_relator(), privado.tiene_perfil() to authenticated;

-- conserva el mejor puntaje
create function privado.mejor_puntaje() returns trigger language plpgsql set search_path='' as
$$ begin new.puntaje:=greatest(old.puntaje,new.puntaje); new.actualizado:=now(); return new; end $$;
create trigger mejor_puntaje before update on public.progreso for each row execute function privado.mejor_puntaje();

alter table public.perfiles enable row level security;
alter table public.progreso enable row level security;
alter table public.avisos enable row level security;
alter table public.codigos enable row level security;
revoke all on public.perfiles, public.progreso, public.avisos, public.codigos from anon, authenticated;
grant select on public.perfiles to authenticated;
grant select, insert(modulo,puntaje), update(modulo,puntaje) on public.progreso to authenticated;
grant select, delete, insert(texto) on public.avisos to authenticated;
grant all on public.perfiles, public.progreso, public.avisos, public.codigos to service_role;

create policy ver on public.perfiles for select to authenticated using (id=(select auth.uid()) or (select privado.es_relator()));
create policy ver on public.progreso for select to authenticated using (user_id=(select auth.uid()) or (select privado.es_relator()));
create policy crear on public.progreso for insert to authenticated with check (user_id=(select auth.uid()));
create policy mejorar on public.progreso for update to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));
create policy ver on public.avisos for select to authenticated using ((select privado.tiene_perfil()));
create policy publicar on public.avisos for insert to authenticated with check ((select privado.es_relator()));
create policy borrar on public.avisos for delete to authenticated using ((select privado.es_relator()));
