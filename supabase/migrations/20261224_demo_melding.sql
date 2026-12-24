-- E-mail aan de eigenaar bij elke demoaanvraag. Vult private.strategy_requests aan en verandert de publieke aanvraagfunctie niet.
-- Dit bestand zet nog niets aan. Pas na het plaatsen van de Edge Function `demo-melding` volgt demo_melding_aanzetten (docs/DEMO-MELDING.md).
create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron with schema pg_catalog;

begin;

alter table private.strategy_requests
 add column gemeld_op timestamptz,
 add column gereserveerd_tot timestamptz,
 add column pogingen integer not null default 0;

-- Supabase weigert via de API elke update zonder where (pg-safeupdate). Daarom staat overal `where enig`.
-- Eén rij met de stand. bezig_tot: er loopt hoogstens één ronde. pauze_tot: na een storing van de mailserver wachten we,
-- zodat veel oproepen of een fout wachtwoord de mailbox info@ nooit blokkeren.
create table private.demo_melding (
 enig boolean primary key default true check (enig),
 functie_url text check (functie_url ~ '^https://[a-z0-9]+\.supabase\.co/functions/v1/demo-melding$'),
 bezig_tot timestamptz,
 pauze_tot timestamptz,
 storingen integer not null default 0,
 laatste_weekbericht timestamptz
);
insert into private.demo_melding default values;
alter table private.demo_melding enable row level security;
revoke all on private.demo_melding from public, anon, authenticated;

-- Begint een ronde. Onwaar als er al een loopt, bij een pauze, of als de melding uitstaat.
create function public.demo_melding_begin()
returns boolean language sql volatile security definer set search_path = '' as $$
 with ronde as (
  update private.demo_melding set bezig_tot = now() + interval '3 minutes'
   where functie_url is not null and coalesce(bezig_tot, '-infinity') < now() and coalesce(pauze_tot, '-infinity') < now()
  returning 1)
 select exists (select 1 from ronde)
$$;

-- Geeft de volgende aanvraag en reserveert ze: eerst wie het minst geprobeerd is, dan de oudste, zodat één lastige aanvraag de andere niet tegenhoudt.
-- Hoogstens 30 mails per ronde van een uur; de rest volgt later. 50 minuten, omdat de controle elk uur anders net te vroeg komt.
create function public.demo_melding_volgende()
returns table(request_id uuid, received_at timestamptz, reply_email text, question text)
language sql volatile security definer set search_path = '' as $$
 update private.strategy_requests r
    set gereserveerd_tot = now() + interval '5 minutes', pogingen = r.pogingen + 1
  where r.request_id = (
   select w.request_id from private.strategy_requests w
    where w.gemeld_op is null and w.question like 'Demo Assisto AI%' and coalesce(w.gereserveerd_tot, '-infinity') < now()
      and (select count(*) from private.strategy_requests g where g.gemeld_op > now() - interval '50 minutes') < 30
    order by w.pogingen, w.received_at limit 1 for update skip locked)
 returning r.request_id, r.received_at, r.reply_email, r.question
$$;

-- gelukt: nooit opnieuw. geweigerd: deze ene mail later opnieuw, met telkens meer tijd ertussen, hoogstens 6 uur.
-- storing: de aanvraag kan er niets aan doen en komt vrij. Vanaf de derde storing op dezelfde aanvraag wacht ze toch, want dan ligt het misschien aan haar.
create function public.demo_melding_afronden(aanvraag uuid, uitslag text)
returns void language plpgsql volatile security definer set search_path = '' as $$
begin
 if uitslag is null or uitslag not in ('gelukt', 'geweigerd', 'storing') then raise exception 'Onbekende uitslag'; end if;
 update private.strategy_requests r
    set gemeld_op = case when uitslag = 'gelukt' then now() end,
        gereserveerd_tot = case when uitslag = 'geweigerd' or (uitslag = 'storing' and r.pogingen >= 3)
         then now() + least(interval '10 minutes' * power(2, least(r.pogingen, 10)), interval '6 hours') end
  where r.request_id = aanvraag and r.gemeld_op is null;
end $$;

-- Is het weekbericht aan de beurt? Vanaf maandag 8 uur Belgische tijd. Verandert niets: pas na verzending telt het als verstuurd.
create function public.demo_melding_weekbericht()
returns table(aanvragen bigint, niet_gemeld bigint)
language sql stable security definer set search_path = '' as $$
 select (select count(*) from private.strategy_requests r where r.question like 'Demo Assisto AI%' and r.received_at > now() - interval '7 days'),
        (select count(*) from private.strategy_requests r where r.question like 'Demo Assisto AI%' and r.gemeld_op is null and r.received_at < now() - interval '1 hour')
   from private.demo_melding m
  where m.functie_url is not null and coalesce(m.laatste_weekbericht, '-infinity') < now() - interval '3 days'
    and extract(isodow from now() at time zone 'Europe/Brussels') = 1 and extract(hour from now() at time zone 'Europe/Brussels') >= 8
$$;

create function public.demo_melding_weekbericht_verstuurd()
returns void language sql volatile security definer set search_path = '' as $$
 update private.demo_melding set laatste_weekbericht = now() where enig
$$;

-- Sluit de ronde. Bij een storing volgt een pauze van 10 minuten, telkens het dubbele, hoogstens 6 uur. Vertrok er in deze ronde nog een mail, dan telt de storing als de eerste.
-- Waar betekent: er wacht nog iets, begin opnieuw. Zo valt een aanvraag die tijdens de ronde binnenkwam niet tussen twee stoelen.
create function public.demo_melding_einde(storing boolean, verstuurd boolean)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
begin
 update private.demo_melding m set bezig_tot = null,
  storingen = case when not storing then 0 when verstuurd then 1 else m.storingen + 1 end,
  pauze_tot = case when storing then now() + least(interval '10 minutes' * power(2, least(case when verstuurd then 0 else m.storingen end, 10)), interval '6 hours') end
  where m.enig;
 return not storing and (select count(*) from private.strategy_requests g where g.gemeld_op > now() - interval '50 minutes') < 30
  and exists (select 1 from private.strategy_requests w where w.gemeld_op is null and w.question like 'Demo Assisto AI%' and coalesce(w.gereserveerd_tot, '-infinity') < now());
end $$;

-- Verwittigt de Edge Function meteen. Een fout hier mag een aanvraag nooit tegenhouden: de controle elk uur vangt ze dan op.
create function private.demo_melding_verwittig()
returns trigger language plpgsql security definer set search_path = '' as $$
declare adres text;
begin
 select functie_url into adres from private.demo_melding;
 if adres is not null then
  perform net.http_post(url := adres, body := '{}'::jsonb, headers := '{"Content-Type":"application/json"}'::jsonb, timeout_milliseconds := 20000);
 end if;
 return null;
exception when others then
 raise warning 'demo-melding: %', sqlerrm;
 return null;
end $$;
create trigger demo_melding_na_aanvraag after insert on private.strategy_requests
 for each row when (new.question like 'Demo Assisto AI%') execute function private.demo_melding_verwittig();

-- Zet de melding aan voor dit project: onthoudt het adres en controleert elk uur.
create function private.demo_melding_aanzetten(url text)
returns text language plpgsql security definer set search_path = '' as $$
begin
 update private.demo_melding set functie_url = url, bezig_tot = null, pauze_tot = null, storingen = 0 where enig;
 update private.strategy_requests r set gereserveerd_tot = null, pogingen = 0 where r.gemeld_op is null;
 perform cron.schedule('demo-melding', '7 * * * *', format(
  'select net.http_post(url := %L, body := ''{}''::jsonb, headers := ''{"Content-Type":"application/json"}''::jsonb, timeout_milliseconds := 20000)', url));
 return 'De melding staat aan.';
end $$;

create function private.demo_melding_uitzetten()
returns text language plpgsql security definer set search_path = '' as $$
begin
 update private.demo_melding set functie_url = null where enig;
 perform cron.unschedule(j.jobid) from cron.job j where j.jobname = 'demo-melding';
 return 'De melding staat uit. Aanvragen worden nog altijd bewaard.';
end $$;

revoke all on function public.demo_melding_begin(), public.demo_melding_volgende(), public.demo_melding_afronden(uuid, text),
 public.demo_melding_weekbericht(), public.demo_melding_weekbericht_verstuurd(), public.demo_melding_einde(boolean, boolean) from public, anon, authenticated;
grant execute on function public.demo_melding_begin(), public.demo_melding_volgende(), public.demo_melding_afronden(uuid, text),
 public.demo_melding_weekbericht(), public.demo_melding_weekbericht_verstuurd(), public.demo_melding_einde(boolean, boolean) to service_role;
revoke all on function private.demo_melding_verwittig(), private.demo_melding_aanzetten(text), private.demo_melding_uitzetten() from public, anon, authenticated;

commit;
notify pgrst, 'reload schema';
