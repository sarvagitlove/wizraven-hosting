from app.utils.supabase_client import SupabaseClient
import sys

def create_users_table():
    try:
        client = SupabaseClient()
        
        # SQL for creating users table
        create_table_sql = """
        create table if not exists public.users (
            id uuid default gen_random_uuid() primary key,
            email varchar(255) not null unique,
            password_hash varchar(255) not null,
            created_at timestamp with time zone default timezone('utc'::text, now()) not null,
            updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
            last_login timestamp with time zone,
            is_active boolean default true,
            is_verified boolean default false
        );

        -- Enable Row Level Security (RLS)
        alter table public.users enable row level security;

        -- Create policies for row level security
        create policy "Users can view their own data" on public.users
            for select using (auth.uid() = id);

        create policy "Users can update their own data" on public.users
            for update using (auth.uid() = id);

        -- Create email uniqueness index
        create unique index if not exists users_email_idx on public.users (email);

        -- Function to automatically update updated_at timestamp
        create or replace function public.update_updated_at_column()
        returns trigger as $$
        begin
            new.updated_at = timezone('utc'::text, now());
            return new;
        end;
        $$ language plpgsql;

        -- Trigger to automatically update updated_at
        drop trigger if exists users_updated_at on public.users;
        create trigger users_updated_at
            before update on public.users
            for each row
            execute function public.update_updated_at_column();
        """

        # Execute the SQL
        result = client.client.query(create_table_sql).execute()
        print("✅ Users table created successfully!")
        
        # Verify the table exists by trying to select from it
        verify_query = "select exists (select from pg_tables where schemaname = 'public' and tablename = 'users');"
        verify_result = client.client.query(verify_query).execute()
        
        if verify_result.data and verify_result.data[0]['exists']:
            print("✅ Verified users table exists")
            return True
        else:
            print("❌ Could not verify users table creation")
            return False

    except Exception as e:
        print(f"❌ Error creating users table: {str(e)}")
        return False

if __name__ == "__main__":
    success = create_users_table()
    sys.exit(0 if success else 1)