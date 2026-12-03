-- Meridiano 2: stored answers (for "what moved you"), public share tokens.
alter table assessments add column if not exists answers text;
alter table assessments add column if not exists share_token text;
create unique index if not exists assessments_share_idx on assessments (share_token);

update site_settings
set welcome_it = $it$Trenta affermazioni, quattro assi, un ritratto confrontabile. Non è un test morale: è una stima, con il suo margine d'errore.$it$,
    welcome_en = $en$Thirty statements, four axes, a portrait you can compare. Not a moral test: an estimate, with its margin of error.$en$
where id = 1
  and welcome_it like 'Venti domande%';
