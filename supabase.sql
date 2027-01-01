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

-- ===== Clans (Forge des Mondes). À coller une fois, après ce qui précède. =====
create table if not exists public.clans (
  cle text primary key,                       -- nom en minuscules
  nom text not null,
  cree timestamptz not null default now()
);
create table if not exists public.membres (
  joueur text primary key references public.joueurs(cle) on delete cascade,
  clan text not null references public.clans(cle) on delete cascade,
  points int not null default 0,
  semaine int not null default 0,
  arrive timestamptz not null default now()
);
alter table public.clans enable row level security;
alter table public.membres enable row level security;
revoke all on public.clans, public.membres from anon, authenticated;

-- Une seule porte : voir (et envoyer ses points), creer, rejoindre, quitter.
create or replace function public.clan(p_pseudo text, p_code text, p_action text, p_nom text, p_points int)
returns json language plpgsql security definer set search_path = '' as $$
declare
  k text := lower(btrim(p_pseudo)); n text := btrim(coalesce(p_nom, '')); c text := lower(btrim(coalesce(p_nom, '')));
  s int := floor((extract(epoch from now()) / 86400 + 3) / 7); etat text; mien text; compte boolean := false;
begin
  -- même contrôle du code (et même blocage) que pour la sauvegarde
  etat := public.recuperer(p_pseudo, p_code) ->> 'etat';
  if etat <> 'ok' then return json_build_object('etat', etat); end if;
  select clan into mien from public.membres where joueur = k;
  if p_action in ('creer', 'rejoindre') then
    if mien is not null then return json_build_object('etat', 'deja'); end if;
    if char_length(n) not between 3 and 16 then return json_build_object('etat', 'nom'); end if;
    if p_action = 'creer' then
      insert into public.clans (cle, nom) values (c, n) on conflict (cle) do nothing;
      if not found then return json_build_object('etat', 'pris'); end if;
    else
      perform 1 from public.clans where cle = c for update;
      if not found then return json_build_object('etat', 'introuvable'); end if;
      if (select count(*) from public.membres where clan = c) >= 20 then return json_build_object('etat', 'plein'); end if;
    end if;
    insert into public.membres (joueur, clan, semaine) values (k, c, s);
    mien := c;
  elsif p_action = 'quitter' and mien is not null then
    delete from public.membres where joueur = k;
    delete from public.clans where cle = mien and not exists (select 1 from public.membres where clan = mien);
    mien := null;
  elsif mien is not null then
    update public.membres set
      points = least(20000, (case when semaine = s then points else 0 end) + greatest(0, least(coalesce(p_points, 0), 2000))),
      semaine = s where joueur = k;
    compte := true;
  end if;
  if mien is null then
    return json_build_object('etat', 'ok', 'clan', null, 'liste', coalesce((select json_agg(x) from (
      select cl.nom, count(m.joueur) as membres from public.clans cl join public.membres m on m.clan = cl.cle group by cl.cle, cl.nom order by count(m.joueur) desc, cl.nom limit 20) x), '[]'::json));
  end if;
  return json_build_object('etat', 'ok', 'compte', compte,
    'clan', (select nom from public.clans where cle = mien),
    'total', (select coalesce(sum(points), 0) from public.membres where clan = mien and semaine = s),
    'membres', (select json_agg(x) from (select j.pseudo, case when m.semaine = s then m.points else 0 end as points
      from public.membres m join public.joueurs j on j.cle = m.joueur where m.clan = mien order by 2 desc, 1) x));
end $$;

grant execute on function public.clan(text, text, text, text, int) to anon;
