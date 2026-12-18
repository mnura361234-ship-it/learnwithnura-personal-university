-- Structured founder records for LWN-PU.
-- The JSON workspace snapshot remains as a recovery/compatibility layer.

alter table public.practice_submissions add column if not exists client_key text;
alter table public.practice_submissions add constraint practice_submissions_user_client_key unique (user_id, client_key);
alter table public.projects add column if not exists client_key text;
alter table public.projects add constraint projects_user_client_key unique (user_id, client_key);
alter table public.user_diagnostics add column if not exists client_key text;
alter table public.user_diagnostics add constraint user_diagnostics_user_client_key unique (user_id, client_key);

insert into public.learning_domains (id, title, description, sort_order, is_active) values
('mathematics','Mathematics','Build numerical and abstract foundations for engineering and computing.',1,true),
('reasoning','Logical reasoning','Examine claims, recognise patterns, and reach justified conclusions.',2,true),
('computational-thinking','Computational thinking','Turn problems into clear steps a person or computer can follow.',3,true),
('programming','Programming','Express solutions precisely through code.',4,true),
('computer-fundamentals','Computer fundamentals','Understand the systems and components that make computing possible.',5,true)
on conflict (id) do update set title=excluded.title, description=excluded.description, sort_order=excluded.sort_order, is_active=excluded.is_active;

insert into public.lessons (id, domain_id, title, objective, difficulty, estimated_minutes, is_published, sort_order) values
('math-number-sense','mathematics','Understanding numbers','Explain whole numbers, place value, and basic operations.','beginner',25,true,1),
('reasoning-patterns','reasoning','Finding patterns','Identify a pattern and explain the rule behind it.','beginner',25,true,2),
('ct-decomposition','computational-thinking','Breaking a problem into parts','Break a familiar problem into smaller manageable tasks.','beginner',25,true,3),
('programming-variables','programming','What is a variable?','Explain and use a variable to store a value.','beginner',30,true,4),
('computer-components','computer-fundamentals','The main parts of a computer','Describe the roles of the CPU, memory, and storage.','beginner',25,true,5)
on conflict (id) do update set domain_id=excluded.domain_id, title=excluded.title, objective=excluded.objective, difficulty=excluded.difficulty, estimated_minutes=excluded.estimated_minutes, is_published=excluded.is_published, sort_order=excluded.sort_order, updated_at=now();

