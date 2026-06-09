-- ============================================================
-- Taskflow — Full Database Schema
-- Run this entire file in your Supabase SQL Editor
-- ============================================================

-- ────────────────────────────────────────────────
-- TABLES
-- ────────────────────────────────────────────────

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  created_at timestamptz default now()
);

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  color text default '#6366f1',
  owner_id uuid references auth.users(id) on delete cascade not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists project_members (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  role text default 'member' check (role in ('owner', 'admin', 'member')),
  joined_at timestamptz default now(),
  unique(project_id, user_id)
);

create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects(id) on delete cascade not null,
  title text not null,
  description text,
  status text default 'todo' check (status in ('todo', 'inprogress', 'done', 'blocked')),
  priority text default 'medium' check (priority in ('low', 'medium', 'high')),
  assignee_id uuid references auth.users(id) on delete set null,
  created_by uuid references auth.users(id) on delete set null,
  due_date date,
  position integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid references tasks(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  content text not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  type text not null,
  title text not null,
  body text,
  related_task_id uuid references tasks(id) on delete cascade,
  related_project_id uuid references projects(id) on delete cascade,
  is_read boolean default false,
  created_at timestamptz default now()
);

-- ────────────────────────────────────────────────
-- FUNCTIONS & TRIGGERS
-- ────────────────────────────────────────────────

create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

create or replace function add_owner_as_member()
returns trigger language plpgsql security definer as $$
begin
  insert into project_members (project_id, user_id, role)
  values (new.id, new.owner_id, 'owner');
  return new;
end;
$$;

drop trigger if exists on_project_created on projects;
create trigger on_project_created
  after insert on projects
  for each row execute procedure add_owner_as_member();

create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists tasks_updated_at on tasks;
create trigger tasks_updated_at before update on tasks
  for each row execute procedure update_updated_at();

drop trigger if exists projects_updated_at on projects;
create trigger projects_updated_at before update on projects
  for each row execute procedure update_updated_at();

create or replace function notify_task_assigned()
returns trigger language plpgsql security definer as $$
begin
  if new.assignee_id is not null and (old.assignee_id is null or old.assignee_id != new.assignee_id) then
    insert into notifications (user_id, type, title, body, related_task_id, related_project_id)
    values (
      new.assignee_id,
      'task_assigned',
      'You have been assigned a task',
      new.title,
      new.id,
      new.project_id
    );
  end if;
  return new;
end;
$$;

drop trigger if exists on_task_assigned on tasks;
create trigger on_task_assigned
  after insert or update on tasks
  for each row execute procedure notify_task_assigned();

create or replace function notify_task_comment()
returns trigger language plpgsql security definer as $$
declare
  task_record tasks%rowtype;
begin
  select * into task_record from tasks where id = new.task_id;
  if task_record.assignee_id is not null and task_record.assignee_id != new.user_id then
    insert into notifications (user_id, type, title, body, related_task_id, related_project_id)
    values (
      task_record.assignee_id,
      'task_comment',
      'New comment on your task',
      task_record.title,
      new.task_id,
      task_record.project_id
    );
  end if;
  return new;
end;
$$;

drop trigger if exists on_comment_created on comments;
create trigger on_comment_created
  after insert on comments
  for each row execute procedure notify_task_comment();

-- ────────────────────────────────────────────────
-- ROW LEVEL SECURITY
-- ────────────────────────────────────────────────

alter table profiles enable row level security;
alter table projects enable row level security;
alter table project_members enable row level security;
alter table tasks enable row level security;
alter table comments enable row level security;
alter table notifications enable row level security;

-- Profiles
create policy "Public profiles readable" on profiles for select using (true);
create policy "Users update own profile" on profiles for update using (id = auth.uid());

-- Projects
create policy "Members view projects" on projects
  for select using (
    owner_id = auth.uid()
    or id in (select project_id from project_members where user_id = auth.uid())
  );

create policy "Auth users create projects" on projects
  for insert with check (owner_id = auth.uid());

create policy "Owners update projects" on projects
  for update using (owner_id = auth.uid());

create policy "Owners delete projects" on projects
  for delete using (owner_id = auth.uid());

-- Project Members
create policy "Members view memberships" on project_members
  for select using (
    user_id = auth.uid()
    or project_id in (select id from projects where owner_id = auth.uid())
  );

create policy "Admins manage members" on project_members
  for insert with check (
    project_id in (select id from projects where owner_id = auth.uid())
    or project_id in (select project_id from project_members where user_id = auth.uid() and role in ('owner','admin'))
  );

create policy "Admins delete members" on project_members
  for delete using (
    project_id in (select id from projects where owner_id = auth.uid())
  );

-- Tasks
create policy "Members view tasks" on tasks
  for select using (
    project_id in (select project_id from project_members where user_id = auth.uid())
  );

create policy "Members create tasks" on tasks
  for insert with check (
    project_id in (select project_id from project_members where user_id = auth.uid())
  );

create policy "Members update tasks" on tasks
  for update using (
    project_id in (select project_id from project_members where user_id = auth.uid())
  );

create policy "Members delete own tasks" on tasks
  for delete using (
    created_by = auth.uid()
    or project_id in (select id from projects where owner_id = auth.uid())
  );

-- Comments
create policy "Members view comments" on comments
  for select using (
    task_id in (
      select id from tasks where project_id in (
        select project_id from project_members where user_id = auth.uid()
      )
    )
  );

create policy "Members create comments" on comments
  for insert with check (user_id = auth.uid());

create policy "Own comments update" on comments
  for update using (user_id = auth.uid());

create policy "Own comments delete" on comments
  for delete using (user_id = auth.uid());

-- Notifications
create policy "Own notifications" on notifications
  for all using (user_id = auth.uid());
