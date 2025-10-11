import os
from datetime import datetime
from supabase import create_client, Client
from dotenv import load_dotenv

# Explicitly specify the path to the .env file
dotenv_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), '.env')
print(f"Loading .env file from: {dotenv_path}")
load_dotenv(dotenv_path)

class SupabaseClient:
    def __init__(self):
        self.url = os.getenv("SUPABASE_URL")
        # Use service role key for database operations to bypass RLS
        self.service_key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
        self.anon_key = os.getenv("SUPABASE_API_KEY")
        print("SUPABASE_URL:", self.url)
        if not self.url or not self.service_key or not self.anon_key:
            raise ValueError("Supabase URL, Service Role Key, or API Key is missing in environment variables.")
        # Use service role key for database operations
        self.client: Client = create_client(self.url, self.service_key)
        # Use anon key for auth operations
        self.auth_client: Client = create_client(self.url, self.anon_key)
        self.auth = self.auth_client.auth

    def get_user_from_token(self, jwt: str):
        """Return the user object for a given JWT access token using the anon/regular auth client.

        Supabase's gotrue client provides `get_user(jwt)` which will validate the token and
        return user information including id/email. Return None on failure.
        """
        try:
            if not jwt:
                return None
            # The gotrue client exposes a sync `get_user` that accepts a jwt
            user = self.auth.get_user(jwt)
            # user may be a dict-like or an object depending on sdk version
            if not user:
                return None
            # Normalize: if it's a dict with 'user' key, return that
            if isinstance(user, dict) and 'user' in user:
                return user['user']
            return user
        except Exception as e:
            print(f"Supabase get_user_from_token error: {e}")
            return None

    def insert(self, table: str, data: dict):
        try:
            print(f"Inserting into {table}:", data)
            # Ensure timestamps are included
            if 'created_at' not in data:
                data['created_at'] = datetime.utcnow().isoformat()
            if 'updated_at' not in data:
                data['updated_at'] = data['created_at']
                
            response = self.client.table(table).insert(data).execute()
            print("Raw response:", response)
            if hasattr(response, 'error') and response.error:
                raise RuntimeError(f"Error inserting data into {table}: {response.error}")
                
            return response.data[0] if response.data and len(response.data) > 0 else None
            
        except Exception as e:
            print(f"Error in insert operation: {str(e)}")
            raise

    def fetch(self, table: str, query: dict):
        response = self.client.table(table).select("*").match(query).execute()
        if response.error:
            raise RuntimeError(f"Error fetching data from {table}: {response.error}")
        return response.data

    def update(self, table: str, query: dict, data: dict):
        response = self.client.table(table).update(data).match(query).execute()
        if response.error:
            raise RuntimeError(f"Error updating data in {table}: {response.error}")
        return response.data

    def delete(self, table: str, query: dict):
        response = self.client.table(table).delete().match(query).execute()
        if response.error:
            raise RuntimeError(f"Error deleting data from {table}: {response.error}")
        return response.data