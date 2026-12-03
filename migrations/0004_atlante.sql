-- Meridiano 3: two routes (rapido 24 / completo 60). Older rows used the
-- original 30-statement bank: they are tagged 'classico'.
alter table assessments add column if not exists mode text not null default 'classico';

update site_settings
set welcome_it = $it$Sessanta affermazioni (o ventiquattro, nel percorso rapido), quattro assi, ventiquattro famiglie politiche. Non è un test morale: è una carta, con il suo margine d'errore.$it$,
    welcome_en = $en$Sixty statements (or twenty-four on the quick route), four axes, twenty-four political families. Not a moral test: a chart, with its margin of error.$en$
where id = 1
  and (welcome_it like 'Trenta affermazioni%' or welcome_it like 'Venti domande%');
