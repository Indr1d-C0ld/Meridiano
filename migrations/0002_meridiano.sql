-- Meridiano: anonymous assessments, visits, and a single settings row.
-- The default admin code is MERIDIAN until it is changed from the admin panel.

create table if not exists site_settings (
  id integer primary key,
  admin_code_hash text not null,
  code_changed boolean not null default false,
  comments_enabled boolean not null default true,
  premoderate boolean not null default false,
  stats_public boolean not null default true,
  quiz_open boolean not null default true,
  show_figures boolean not null default true,
  default_lang text not null default 'it',
  welcome_it text not null,
  welcome_en text not null,
  disabled_questions text not null default '',
  constraint site_settings_singleton check (id = 1)
);

create table if not exists assessments (
  id serial primary key,
  created_at timestamptz not null default now(),
  lang text not null,
  visitor_key text not null,
  device text not null,
  e smallint not null,
  a smallint not null,
  c smallint not null,
  s smallint not null,
  profile_id text not null,
  confidence smallint not null,
  intensity smallint not null default 0,
  coherence smallint not null default 0,
  cautious boolean not null default false,
  rating smallint,
  comment text,
  comment_status text not null default 'none',
  constraint assessments_rating_ck check (rating is null or (rating between 1 and 5)),
  constraint assessments_status_ck check (comment_status in ('none', 'pending', 'visible', 'hidden'))
);

create index if not exists assessments_created_idx on assessments (created_at desc);
create index if not exists assessments_visitor_idx on assessments (visitor_key);

create table if not exists visits (
  id serial primary key,
  created_at timestamptz not null default now(),
  day date not null default current_date,
  visitor_key text not null,
  path text not null,
  lang text not null,
  device text not null
);

create index if not exists visits_day_idx on visits (day);
create index if not exists visits_visitor_idx on visits (visitor_key);

insert into site_settings (id, admin_code_hash, welcome_it, welcome_en)
values (
  1,
  'c134654a530458995039b105d554d766b41ccabf96402922e104f328c827f243',
  $it$Venti domande, quattro assi, un ritratto confrontabile. Non è un test morale: è una stima, con un margine.$it$,
  $en$Twenty questions, four axes, a portrait you can compare. Not a moral test: an estimate, with a margin.$en$
)
on conflict (id) do nothing;
