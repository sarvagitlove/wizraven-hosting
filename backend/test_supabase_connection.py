from app.utils.supabase_client import SupabaseClient

def test_connection():
    try:
        client = SupabaseClient()
        # Try to list all tables to verify connection
        print("Successfully created Supabase client!")
        
        # Try a simple query on the support_answers table
        try:
            result = client.client.table("support_answers").select("*").limit(1).execute()
            print("Successfully queried support_answers table!")
            print("Query result:", result.data)
        except Exception as e:
            print("Error querying support_answers table:", str(e))
            
        # For debugging, let's also try to get information about available tables
        try:
            # Note: This requires appropriate permissions
            result = client.client.rpc('get_tables').execute()
            print("\nAvailable tables:", result.data if result.data else "No table information available")
        except Exception as e:
            print("Error getting table information:", str(e))
    except Exception as e:
        print("Error connecting to Supabase:", str(e))

if __name__ == "__main__":
    test_connection()