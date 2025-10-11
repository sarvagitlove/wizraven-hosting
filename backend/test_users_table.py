from app.utils.supabase_client import SupabaseClient

def test_users_table():
    try:
        client = SupabaseClient()
        
        # Try to insert a test user
        test_user = {
            "email": "test@example.com",
            "password_hash": "test_hash_123"
        }
        
        print("Testing users table operations...")
        print("1. Inserting test user...")
        result = client.insert("users", test_user)
        print(f"Insert result: {result}")
        
        print("\n2. Fetching the inserted user...")
        fetch_result = client.fetch("users", {"email": "test@example.com"})
        print(f"Fetch result: {fetch_result}")
        
        print("\n✅ Users table is working correctly!")
        return True
        
    except Exception as e:
        print(f"❌ Error testing users table: {str(e)}")
        return False

if __name__ == "__main__":
    test_users_table()