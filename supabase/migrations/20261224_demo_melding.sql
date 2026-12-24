-- E-mail aan de eigenaar bij elke demoaanvraag. Vult private.strategy_requests aan en verandert de publieke aanvraagfunctie niet.
-- Dit bestand zet nog niets aan. Pas na het plaatsen van de Edge Function `demo-melding` volgt demo_melding_aanzetten (docs/DEMO-MELDING.md).
begin;

alter table private.strategy_requests
 add column gemeld_op timestamptz,
 add column gereserveerd_tot timestamptz,
 add column pogingen integer not null default 0;

create table private.demo_melding (
 enig boolean primary key default true check (enig),
 functie_url text check (functie_url ~ '^https://[a-z0-9]+\.supabase\.co/functions/v1/demo-melding$'),
 laatste_weekbericht timestamptz
);
insert into private.demo_melding default values;
alter table private.demo_melding enable row level security;
revoke all on private.demo_melding from public, anon, authenticated;

-- Geeft aanvragen die nog gemeld moeten worden en reserveert ze, zodat twee gelijktijdige oproepen nooit twee mails sturen.
create function public.demo_melding_ophalen()
returns table(request_id uuid, received_at timestamptz, reply_email text, question text)
language sql volatile security definer set search_path = '' as $$
 update private.strategy_requests r
    set gereserveerd_tot = now() + interval '5 minutes', pogingen = r.pogingen + 1
  where r.request_id in (
   select w.request_id from private.strategy_requests w
    where w.gemeld_op is null and w.question like 'Demo Assisto AI%'
      and (w.gereserveerd_tot is null or w.gereserveerd_tot < now())
    order by w.received_at limit 10 for update skip locked)
 returning r.request_id, r.received_at, r.reply_email, r.question
$$;

-- Gelukt: nooit opnieuw. Mislukt: later opnieuw, telkens met meer tijd ertussen (hoogstens een dag), zodat de mailbox niet blokkeert.
create function public.demo_melding_afronden(aanvraag uuid, gelukt boolean)
returns void language sql volatile security definer set search_path = '' as $$
 update private.strategy_requests r
    set gemeld_op = case when gelukt then now() end,
        gereserveerd_tot = case when gelukt then null else now() + least(interval '10 minutes' * power(2, least(r.pogingen, 10)), interval '1 day') end
  where r.request_id = aanvraag and r.gemeld_op is null
$$;

-- Hoogstens één weekbericht per week, vanaf maandag 8 uur Belgische tijd. Geeft niets terug als het nog niet aan de beurt is.
create function public.demo_melding_weekbericht()
returns table(vorig timestamptz, aanvragen bigint, niet_gemeld bigint)
language plpgsql volatile security definer set search_path = '' as $$
declare
 v_nu timestamp := now() at time zone 'Europe/Brussels';
 v_vorig timestamptz;
begin
 select m.laatste_weekbericht into v_vorig from private.demo_melding m where m.functie_url is not null for update;
 if not found or extract(isodow from v_nu) <> 1 or extract(hour from v_nu) < 8
    or v_vorig > now() - interval '3 days' then return; end if;
 update private.demo_melding set laatste_weekbericht = now();
 return query select v_vorig,
  (select count(*) from private.strategy_requests r where r.question like 'Demo Assisto AI%' and r.received_at > now() - interval '7 days'),
  (select count(*) from private.strategy_requests r where r.question like 'Demo Assisto AI%' and r.gemeld_op is null);
end $$;

-- Mislukt het weekbericht, dan mag het volgende uur het opnieuw proberen.
create function public.demo_melding_weekbericht_terug(vorig timestamptz)
returns void language sql volatile security definer set search_path = '' as $$
 update private.demo_melding set laatste_weekbericht = vorig
$$;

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
 create extension if not exists pg_net;
 create extension if not exists pg_cron;
 update private.demo_melding set functie_url = url;
 perform cron.schedule('demo-melding', '7 * * * *', format(
  'select net.http_post(url := %L, body := ''{}''::jsonb, headers := ''{"Content-Type":"application/json"}''::jsonb, timeout_milliseconds := 20000)', url));
 return 'De melding staat aan.';
end $$;

create function private.demo_melding_uitzetten()
returns text language plpgsql security definer set search_path = '' as $$
begin
 update private.demo_melding set functie_url = null;
 perform cron.unschedule('demo-melding');
 return 'De melding staat uit. Aanvragen worden nog altijd bewaard.';
end $$;

revoke all on function public.demo_melding_ophalen(), public.demo_melding_afronden(uuid, boolean),
 public.demo_melding_weekbericht(), public.demo_melding_weekbericht_terug(timestamptz) from public, anon, authenticated;
grant execute on function public.demo_melding_ophalen(), public.demo_melding_afronden(uuid, boolean),
 public.demo_melding_weekbericht(), public.demo_melding_weekbericht_terug(timestamptz) to service_role;
revoke all on function private.demo_melding_verwittig(), private.demo_melding_aanzetten(text), private.demo_melding_uitzetten() from public, anon, authenticated;

commit;
