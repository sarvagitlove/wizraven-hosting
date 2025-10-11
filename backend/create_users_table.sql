-- Drop the existing table if it exists
drop table if exists public.users;

-- Create the users table
create table public.users (
    id uuid primary key,
    username varchar(255) unique not null,
    email varchar(255) unique not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security
alter table public.users enable row level security;

-- Create policies
-- Allow anyone to create their own user profile
create policy "Allow users to create their own profile" on public.users
    for insert
    with check (auth.uid() = id);

-- Allow authenticated users to view their own profile
create policy "Allow users to view their own profile" on public.users
    for select
    using (auth.uid() = id);

-- Allow authenticated users to update their own profile
create policy "Allow users to update their own profile" on public.users
    for update
    using (auth.uid() = id);

-- Create updated_at trigger
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
security definer
as $$
begin
    new.updated_at = timezone('utc'::text, now());
    return new;
end;
$$;

-- Create the trigger
create trigger handle_users_updated_at
    before update on public.users
    for each row
    execute procedure public.handle_updated_at();