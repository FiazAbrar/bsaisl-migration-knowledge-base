-- Weekly answer review: paste each query into Neon's SQL editor (project navigator-bot), read-only.
-- Ratings come from the "Was this answer useful?" buttons (src/conversation/buttons.ts). Each rating is
-- deleted with the answer it rates (90 days, or "delete my data"), so only recent weeks can be reviewed.
-- Every "no" that turns out to be a real fault becomes a question in evals/questions.csv.

-- 1. The week in numbers: answers, ratings, and the share rated "no".
select
  count(*) filter (where t.role = 'bot')                            as answers,
  count(f.turn_id)                                                  as rated,
  count(*) filter (where f.rating = 'up')                           as yes,
  count(*) filter (where f.rating = 'down')                         as no,
  round(100.0 * count(*) filter (where f.rating = 'down') / nullif(count(f.turn_id), 0)) as pct_no
from turns t
left join feedback f on f.turn_id = t.id
where t.created_at > now() - interval '7 days';

-- 2. Every answer rated "no": the question before it, the answer, and what the person wrote next
--    (after "no" the bot asks what was missing or wrong).
select
  f.created_at::date as day,
  (select q.text from turns q where q.user_key = a.user_key and q.role = 'user' and q.id < a.id
    order by q.id desc limit 1) as question,
  a.text as answer,
  (select n.text from turns n where n.user_key = a.user_key and n.role = 'user' and n.id > a.id
    order by n.id limit 1) as next_message
from feedback f
join turns a on a.id = f.turn_id
where f.rating = 'down' and f.created_at > now() - interval '7 days'
order by f.created_at;

-- 3. Ten random answers from the week, to read whatever their rating.
select
  (select q.text from turns q where q.user_key = a.user_key and q.role = 'user' and q.id < a.id
    order by q.id desc limit 1) as question,
  a.text as answer,
  f.rating
from turns a
left join feedback f on f.turn_id = a.id
where a.role = 'bot' and a.created_at > now() - interval '7 days'
order by random()
limit 10;

-- 4. Questions asked again and again (same words, more than one person), to check the guides cover them.
select lower(trim(text)) as question, count(distinct user_key) as people
from turns
where role = 'user' and created_at > now() - interval '7 days' and length(text) > 10
group by 1
having count(distinct user_key) > 1
order by people desc
limit 20;
