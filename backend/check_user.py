from app.utils.supabase_client import SupabaseClient

def check_user(email: str):
    try:
        # Initialize Supabase client
        supabase = SupabaseClient()
        
        # Check auth users
        try:
            auth_user = supabase.client.auth.admin.list_users()
            print("\nAuth Users:", auth_user)
        except Exception as e:
            print(f"Error checking auth users: {e}")
        
        # Query the users table
        try:
            profile_response = supabase.client.table('users').select("*").eq('email', email).execute()
            print("\nUser Profile:", profile_response.data if profile_response else None)
        except Exception as e:
            print(f"Error checking user profile: {e}")
            
        return True
            
    except Exception as e:
        print(f"Error checking user: {e}")
        return None

if __name__ == "__main__":
    check_user("learnsarva@gmail.com")