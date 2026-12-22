-- Meridiano 3.1.

-- 1. Anonymous funnel: daily totals only, no identifier of any kind.
--    step: 0 = first answer, 25/50/75 = share of the route, 100 = submitted.
create table if not exists quiz_funnel (
  day date not null default current_date,
  mode text not null,
  step smallint not null,
  n integer not null default 0,
  primary key (day, mode, step),
  constraint quiz_funnel_step_ck check (step in (0, 25, 50, 75, 100))
);

-- 2. Visits no longer share an identifier with the answers. New visits carry a
--    key that changes every day; the old ones get a random one here, and the
--    correspondence is not kept anywhere.
update visits
set visitor_key = m.fresh
from (
  select visitor_key as old, gen_random_uuid()::text as fresh
  from (select distinct visitor_key from visits) d
) m
where visits.visitor_key = m.old;

-- 3. Comments wait for approval unless the admin decides otherwise.
alter table site_settings alter column premoderate set default true;
update site_settings set premoderate = true where id = 1;
