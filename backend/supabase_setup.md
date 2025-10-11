# Supabase Setup Guide

## Step 1: Create a Supabase Project
1. Go to [Supabase](https://supabase.com/).
2. Sign in or create an account.
3. Create a new project and note down the project URL and API key.

## Step 2: Configure Database
1. Navigate to the "Database" section in the Supabase dashboard.
2. Create the necessary tables and schemas for your application.

## Step 3: Update Environment Variables
1. Open the `.env.local` file in your project.
2. Replace the existing database configuration with the following:

```
SUPABASE_URL=<your-supabase-url>
SUPABASE_KEY=<your-supabase-api-key>
DATABASE_URL=postgresql://<username>:<password>@<host>:<port>/<database>
```

## Step 4: Update Application Code
1. Update the database connection logic in your application to use the new `DATABASE_URL`.
2. Ensure that any Supabase-specific configurations are added.

## Step 5: Test the Application
1. Run the application and verify that it connects to the Supabase database.
2. Test all endpoints to ensure they work as expected.

## Step 6: Deploy Changes
1. Commit the changes to your repository.
2. Deploy the updated application to your hosting environment.