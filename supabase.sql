-- Arcade Pépite : sauvegardes en ligne et classement. À coller dans Supabase > SQL Editor, puis « Run ».
-- La table est fermée : le jeu ne peut passer que par les trois fonctions du bas.

create table if not exists public.joueurs (
  cle text primary key,                       -- pseudo en minuscules
  pseudo text not null,
  code text not null,                         -- empreinte du code, jamais le code lui-même
  sauvegarde text not null default '',
  scores jsonb not null default '{}'::jsonb,
  essais int not null default 0,              -- codes faux d'affilée
  bloque_jusqua timestamptz,
  maj timestamptz not null default now()
);
alter table public.joueurs enable row level security;
revoke all on public.joueurs from anon, authenticated;

-- Enregistre la partie. Crée le joueur si le pseudo est libre.
-- Réponses : ok, mauvais_code, bloque, invalide.
create or replace function public.enregistrer(p_pseudo text, p_code text, p_sauvegarde text, p_scores jsonb)
returns text language plpgsql security definer set search_path = '' as $$
declare
  nom text := btrim(p_pseudo); k text := lower(btrim(p_pseudo)); h text; j public.joueurs;
begin
  if nom is null or char_length(nom) not between 1 and 14 or p_code is null or p_code !~ '^[0-9]{4}$'
     or p_sauvegarde is null or length(p_sauvegarde) > 200000 or p_scores is null or length(p_scores::text) > 2000 then
    return 'invalide';
  end if;
  h := encode(sha256(convert_to(k || ':' || p_code, 'UTF8')), 'hex');
  insert into public.joueurs (cle, pseudo, code, sauvegarde, scores) values (k, nom, h, p_sauvegarde, p_scores)
    on conflict (cle) do nothing;
  select * into j from public.joueurs where cle = k for update;
  if j.bloque_jusqua > now() then return 'bloque'; end if;
  if j.code <> h then
    update public.joueurs set essais = case when essais >= 9 then 0 else essais + 1 end,
      bloque_jusqua = case when essais >= 9 then now() + interval '1 hour' end where cle = k;
    return 'mauvais_code';
  end if;
  update public.joueurs set pseudo = nom, sauvegarde = p_sauvegarde, scores = p_scores, essais = 0, bloque_jusqua = null, maj = now() where cle = k;
  return 'ok';
end $$;

-- Rend la partie si le pseudo et le code sont bons (10 essais faux = bloqué 1 heure).
create or replace function public.recuperer(p_pseudo text, p_code text)
returns json language plpgsql security definer set search_path = '' as $$
declare
  k text := lower(btrim(p_pseudo)); j public.joueurs;
begin
  select * into j from public.joueurs where cle = k for update;
  if not found then return json_build_object('etat', 'inconnu'); end if;
  if j.bloque_jusqua > now() then return json_build_object('etat', 'bloque'); end if;
  if j.code is distinct from encode(sha256(convert_to(k || ':' || coalesce(p_code, ''), 'UTF8')), 'hex') then
    update public.joueurs set essais = case when essais >= 9 then 0 else essais + 1 end,
      bloque_jusqua = case when essais >= 9 then now() + interval '1 hour' end where cle = k;
    return json_build_object('etat', 'mauvais_code');
  end if;
  update public.joueurs set essais = 0, bloque_jusqua = null where cle = k;
  return json_build_object('etat', 'ok', 'sauvegarde', j.sauvegarde);
end $$;

-- Classement : seulement les pseudos et les scores, jamais les codes ni les sauvegardes.
create or replace function public.classement()
returns table (pseudo text, scores jsonb) language sql security definer set search_path = '' as $$
  select pseudo, scores from public.joueurs order by maj desc limit 200
$$;

grant execute on function public.enregistrer(text, text, text, jsonb), public.recuperer(text, text), public.classement() to anon;
