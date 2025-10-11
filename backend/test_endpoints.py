import requests

BASE_URL = "http://127.0.0.1:8000"

# Test Register Endpoint
def test_register():
    payload = {
        "username": "testuser",
        "password": "testpassword"
    }
    response = requests.post(f"{BASE_URL}/register", json=payload)
    print("Register Response:", response.status_code, response.json())

# Test Login Endpoint
def test_login():
    payload = {
        "username": "testuser",
        "password": "testpassword"
    }
    response = requests.post(f"{BASE_URL}/login", json=payload)
    print("Login Response:", response.status_code, response.json())

# Test Profile Endpoint
def test_profile():
    headers = {
        "Authorization": "Bearer <ACCESS_TOKEN>"  # Replace <ACCESS_TOKEN> with the token from login
    }
    response = requests.get(f"{BASE_URL}/profile", headers=headers)
    print("Profile Response:", response.status_code, response.json())

if __name__ == "__main__":
    test_register()
    test_login()
    test_profile()