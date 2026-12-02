-- Requests are available to Grow Faster in the project's private schema.
create table private.strategy_requests (
  request_id uuid primary key,
  received_at timestamptz not null default now(),
  reply_email text not null,
  question text not null,
  language text not null
);
alter table private.strategy_requests enable row level security;
revoke all on private.strategy_requests from public, anon, authenticated;
create index strategy_requests_received on private.strategy_requests (received_at);

create function public.submit_strategy_request(request_id uuid, reply_email text, question text, language text)
returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  address text := lower(trim(reply_email));
begin
  if request_id is null or address is null or length(address) > 254
     or address !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
     or question is null or length(trim(question)) not between 1 and 2000
     or language is null or language not in ('nl','fr','en') then
    raise exception using errcode = '22023', message = 'Invalid request';
  end if;
  -- Serialize the short intake transaction so retries and limits are atomic.
  perform pg_advisory_xact_lock(74616213);
  if exists (select 1 from private.strategy_requests r where r.request_id = $1) then
    return exists (select 1 from private.strategy_requests r where r.request_id = $1
      and r.reply_email = address and r.question = trim($3) and r.language = $4);
  end if;
  if (select count(*) from private.strategy_requests r where received_at > now() - interval '10 minutes') >= 60
     or (select count(*) from private.strategy_requests r where received_at > now() - interval '1 hour' and r.reply_email = address) >= 4 then
    raise exception using errcode = 'P0001', message = 'Too many requests';
  end if;
  insert into private.strategy_requests values ($1, now(), address, trim($3), $4);
  return true;
end;
$$;
revoke all on function public.submit_strategy_request(uuid,text,text,text) from public;
grant execute on function public.submit_strategy_request(uuid,text,text,text) to anon, authenticated;
