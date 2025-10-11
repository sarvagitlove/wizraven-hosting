import os
from fastapi import FastAPI, HTTPException, Depends, Header, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict
from typing import Any
from datetime import datetime
from .agents.parser_agent import ParserAgent
from .agents.analyzer_agent import AnalyzerAgent
from .agents.knowledge_agent import KnowledgeAgent
from .agents.crawler_agent import CrawlerAgent
from .schemas.user import UserCreate, UserLogin, UserProfile
from .utils.supabase_client import SupabaseClient
from .utils.auth import hash_password, verify_password
import time
from typing import Any

# Initialize Supabase client
supabase = SupabaseClient()

app = FastAPI(
    title="Wizraven API",
    description="AI-powered network log analysis API",
    version="0.1.0"
)


@app.middleware("http")
async def redact_api_key_middleware(request: Request, call_next):
    """Middleware to log request bodies with api_key redacted to avoid leaking keys in logs.

    It reads the incoming body, redacts any top-level `api_key` field, prints a single-line
    redacted log, and restores the body for downstream handlers.
    """
    try:
        body = await request.body()
        redacted = None
        if body:
            import json
            try:
                j = json.loads(body)
                if isinstance(j, dict) and 'api_key' in j:
                    j['api_key'] = '<REDACTED>'
                redacted = json.dumps(j)
            except Exception:
                # not JSON or parse failed
                redacted = body.decode(errors='ignore')
            print(f"[request] {request.method} {request.url.path} body={redacted}")
            # restore body for downstream by setting ._body
            request._body = body
    except Exception as e:
        print(f"[middleware] error reading body: {e}")

    response = await call_next(request)
    return response

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
        "https://honeydew-grasshopper-958318.hostingersite.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize agents
parser_agent = ParserAgent()
analyzer_agent = AnalyzerAgent()
knowledge_agent = KnowledgeAgent()
crawler_agent = CrawlerAgent()

# Database dependency
def get_db():
    try:
        yield supabase
    finally:
        pass

class Message(BaseModel):
    content: str
    context: Optional[Dict] = None

class AgentResponse(BaseModel):
    agent_type: str
    content: str
    metadata: Optional[Dict] = None


class ChatRequest(BaseModel):
    text: str
    api_key: Optional[str] = None
    context: Optional[List[Dict]] = None


# Simple in-memory rate limiter: mapping ip -> list[timestamp]
RATE_LIMIT_WINDOW = 60  # seconds
RATE_LIMIT_MAX = 30     # max requests per window
_rate_store: Dict[str, List[float]] = {}


def _check_rate_limit(client_ip: str) -> None:
    now = time.time()
    lst = _rate_store.get(client_ip, [])
    # prune
    lst = [ts for ts in lst if ts > now - RATE_LIMIT_WINDOW]
    if len(lst) >= RATE_LIMIT_MAX:
        raise HTTPException(status_code=429, detail="Rate limit exceeded")
    lst.append(now)
    _rate_store[client_ip] = lst


@app.get('/api/enhanced_available')
async def enhanced_available():
    """Return whether a server-side Cerebras API key is present.

    Clients can use this to decide whether Enhanced mode should be enabled by default.
    """
    server_key = bool(os.getenv('CEREBRAS_API_KEY'))
    return {"server_key": server_key}


# --- Per-user key storage endpoints ---
from .utils.crypto import (
    encrypt_key,
    decrypt_key,
    compute_key_hash,
    encryption_available,
)


def _extract_user_id_from_request(request: Request) -> Optional[str]:
    """Try to resolve the user id from the incoming request.

    Order:
      1. Authorization: Bearer <access_token> -> validate with Supabase auth client
      2. x-user-id header (backwards compatibility/testing)
    Returns user_id string or None.
    """
    # Try Authorization header
    auth_header = request.headers.get('authorization') or request.headers.get('Authorization')
    if auth_header and auth_header.lower().startswith('bearer '):
        token = auth_header.split(' ', 1)[1].strip()
        if token:
            user = None
            try:
                user = supabase.get_user_from_token(token)
            except Exception as e:
                print(f"Error resolving user from token: {e}")
            # user may be an object or dict-like
            if user:
                try:
                    # try common shapes
                    return getattr(user, 'id', None) or user.get('id')
                except Exception:
                    return None

    # Fallback to legacy header
    user_id = request.headers.get('x-user-id') or request.headers.get('X-User-Id')
    return user_id


@app.post('/api/settings/key')
async def store_user_key(request: Request):
    """Store encrypted API key for a user. Accepts Authorization: Bearer <access_token> or legacy header 'x-user-id'. Body JSON: { api_key: str, consent: bool }"""
    user_id = _extract_user_id_from_request(request)
    if not user_id:
        raise HTTPException(status_code=401, detail='Missing user credentials (provide Authorization Bearer token or x-user-id header)')

    body = await request.json()
    api_key = body.get('api_key') or body.get('key')
    consent = bool(body.get('consent', False))

    if not api_key:
        raise HTTPException(status_code=400, detail='Missing api_key in body')
    if not consent:
        raise HTTPException(status_code=400, detail='Consent required to save key on server')

    if not encryption_available():
        raise HTTPException(status_code=503, detail='Server-side encryption not configured; cannot save key')

    try:
        enc = encrypt_key(api_key)
        khash = compute_key_hash(api_key)

        # upsert into user_keys table: store encrypted_key and key_hash and timestamps
        try:
            existing = supabase.client.table('user_keys').select('*').eq('user_id', user_id).execute()
            if existing and existing.data:
                resp = supabase.client.table('user_keys').update({
                    'encrypted_key': enc,
                    'key_hash': khash,
                    'updated_at': datetime.utcnow().isoformat()
                }).eq('user_id', user_id).execute()
            else:
                resp = supabase.client.table('user_keys').insert({
                    'user_id': user_id,
                    'encrypted_key': enc,
                    'key_hash': khash,
                    'created_at': datetime.utcnow().isoformat()
                }).execute()
        except Exception as e:
            print(f"DB error storing user key: {e}")
            raise HTTPException(status_code=500, detail='DB error')

        return {'status': 'ok', 'metadata': {'key_hash': khash, 'saved_at': datetime.utcnow().isoformat()}}
    except HTTPException:
        raise
    except Exception as e:
        print(f"store_user_key error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get('/api/settings/key')
async def get_user_key(request: Request):
    """Return metadata about saved key for the requesting user (no raw key). Requires auth."""
    user_id = _extract_user_id_from_request(request)
    if not user_id:
        raise HTTPException(status_code=401, detail='Missing user credentials (provide Authorization Bearer token or x-user-id header)')
    try:
        resp = supabase.client.table('user_keys').select('user_id', 'key_hash', 'created_at', 'updated_at').eq('user_id', user_id).execute()
        if resp and resp.data:
            meta = resp.data[0]
            return {'has_key': True, 'metadata': meta}
        return {'has_key': False}
    except Exception as e:
        print(f"DB error fetching user key: {e}")
        raise HTTPException(status_code=500, detail='DB error')


@app.delete('/api/settings/key')
async def delete_user_key(request: Request):
    user_id = _extract_user_id_from_request(request)
    if not user_id:
        raise HTTPException(status_code=401, detail='Missing user credentials (provide Authorization Bearer token or x-user-id header)')
    try:
        resp = supabase.client.table('user_keys').delete().eq('user_id', user_id).execute()
        return {'deleted': True}
    except Exception as e:
        print(f"DB error deleting user key: {e}")
        raise HTTPException(status_code=500, detail='DB error')


@app.post('/api/chat')
async def chat_endpoint(payload: ChatRequest, request: Request):
    """Accepts a chat/analyze request, calls AnalyzerAgent, and returns structured result.

    Body: { text: str, api_key?: str, context?: list }
    """
    client_ip = (request.client.host if request.client else 'unknown')
    print(f"[chat] request from {client_ip}: text(len)={len(payload.text) if payload.text else 0}")

    # basic rate limiting per IP
    try:
        _check_rate_limit(client_ip)
    except HTTPException:
        raise
    except Exception as e:
        print(f"Rate limiter error: {e}")

    try:
        # Determine API key source in order:
        # 1) payload.api_key (memory-only/session)
        # 2) saved per-user key (if authenticated and saved)
        # 3) server env CEREBRAS_API_KEY (demo)

        api_key = None
        used_source = None

        if payload.api_key:
            api_key = payload.api_key
            used_source = 'payload'
        else:
            # Check for authenticated user's saved key
            user_id = _extract_user_id_from_request(request)
            if user_id:
                try:
                    row = supabase.client.table('user_keys').select('encrypted_key').eq('user_id', user_id).execute()
                    if row and row.data:
                        enc = row.data[0].get('encrypted_key')
                        if enc:
                            try:
                                api_key = decrypt_key(enc)
                                used_source = 'saved'
                                # update last_used timestamp
                                try:
                                    supabase.client.table('user_keys').update({'last_used': datetime.utcnow().isoformat()}).eq('user_id', user_id).execute()
                                except Exception:
                                    pass
                            except Exception as e:
                                print(f"[chat] failed to decrypt saved key for user {user_id}: {e}")
                                # fall through to server env key
                except Exception as e:
                    print(f"[chat] DB error reading saved key for user {user_id}: {e}")

        if not api_key:
            # fallback to server key
            if os.getenv('CEREBRAS_API_KEY'):
                api_key = os.getenv('CEREBRAS_API_KEY')
                used_source = 'server'

        if not api_key:
            # No key available — return helpful error
            raise HTTPException(status_code=400, detail='No API key provided and no server demo key available')

        # Call analyzer agent (do not log api_key)
        result: Any = await analyzer_agent.analyze_mixed_input(payload.text, api_key, payload.context)
        # Log a light summary (do not include keys)
        print(f"[chat] result keys: {list(result.keys()) if isinstance(result, dict) else 'raw'}; used_source={used_source}")
        return result
    except HTTPException:
        raise
    except Exception as e:
        print(f"[chat] error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/")
async def root():
    return {"message": "Hello Wizraven!"}

@app.post("/api/register", response_model=UserProfile)
async def register(user: UserCreate, db = Depends(get_db)):
    try:
        print(f"Received registration request for email: {user.email}")
        
        try:
            # Create user in Supabase Auth with redirect URL
            site_url = os.getenv("SITE_URL", "https://honeydew-grasshopper-958318.hostingersite.com")  # Production URL
            auth_response = db.auth_client.auth.sign_up({
                "email": user.email,
                "password": user.password,
                "options": {
                    "email_redirect_to": f"{site_url}/login?verified=true",
                    "data": {
                        "username": user.username,
                        "site_url": site_url
                    }
                }
            })
            
            # Convert the auth response to a dictionary to check its structure
            print("Auth Response:", auth_response)
            
            if hasattr(auth_response, 'user') and auth_response.user:
                user_data = auth_response.user
            elif isinstance(auth_response, dict) and 'user' in auth_response:
                user_data = auth_response['user']
            else:
                print("Unexpected auth response structure:", auth_response)
                raise HTTPException(status_code=500, detail="Failed to create user")
            
            # Get user ID from response
            user_id = user_data.id if hasattr(user_data, 'id') else user_data.get('id')
            if not user_id:
                print("No user ID found in auth response:", user_data)
                raise HTTPException(status_code=500, detail="Failed to get user ID")
                
            # Insert into users table
            try:
                user_info = {
                    "id": user_id,
                    "username": user.username,
                    "email": user.email,
                    "created_at": datetime.utcnow().isoformat(),
                    "updated_at": datetime.utcnow().isoformat()
                }
                print("Inserting user into database:", user_info)
                insert_response = db.insert("users", user_info)
                print("Database insert response:", insert_response)
                
            except Exception as db_error:
                print(f"Database error: {str(db_error)}")
                # Log the error but don't fail the registration since auth was successful
                print("Error details:", str(db_error))
            
            # Return user profile with timestamps
            now = datetime.utcnow().isoformat()
            return UserProfile(
                id=user_info["id"],
                username=user.username,
                email=user.email,
                created_at=now,
                updated_at=now
            )
            
        except Exception as e:
            error_msg = str(e).lower()
            print(f"Registration error: {error_msg}")
            if "already registered" in error_msg or "already been registered" in error_msg:
                raise HTTPException(status_code=400, detail="Email already registered")
            elif "invalid email" in error_msg:
                raise HTTPException(status_code=400, detail="Invalid email format")
            elif "password" in error_msg and "characters" in error_msg:
                raise HTTPException(status_code=400, detail="Password must be at least 6 characters")
            raise HTTPException(status_code=500, detail=str(e))
            
    except HTTPException:
        raise
    except Exception as e:
        print(f"Unexpected error during registration: {str(e)}")
        raise HTTPException(status_code=500, detail="An unexpected error occurred")
        print(f"Unexpected error during registration: {str(e)}")
        raise HTTPException(status_code=500, detail="An unexpected error occurred")
        
        # Check if username exists in profiles
        if not user.username:
            user.username = user.email.split('@')[0]
            print(f"Generated username: {user.username}")
        
        print("Checking if username exists...")
        try:
            username_check = db.client.table('users').select('username').eq('username', user.username).execute()
            print(f"Username check result: {username_check.data}")
            if username_check.data:
                raise HTTPException(status_code=400, detail="Username already taken")
        except Exception as e:
            print(f"Error checking username: {str(e)}")
            # Check if the error is related to the table not existing
            if "relation" in str(e) and "does not exist" in str(e):
                print("Users table does not exist, will be created on first insert")
        
        # Validate password length
        if not user.password or len(user.password) < 6:
            raise HTTPException(status_code=400, detail="Password must be at least 6 characters long")
        
        # Create user in Supabase Auth with better error handling
        try:
            print("Creating user in Supabase Auth...")
            auth_response = db.client.auth.sign_up({
                "email": user.email,
                "password": user.password
            })
            
            if not auth_response:
                raise HTTPException(status_code=500, detail="Authentication service error")
            
            if not hasattr(auth_response, 'user') or not auth_response.user:
                if hasattr(auth_response, 'error'):
                    raise HTTPException(status_code=400, detail=str(auth_response.error))
                raise HTTPException(status_code=500, detail="Invalid authentication response")
            
            auth_user = auth_response.user
            print(f"User created in auth with ID: {auth_user.id}")
            
            # Create user profile with all required fields
            profile_data = {
                "id": auth_user.id,
                "username": user.username,
                "email": user.email,
                "created_at": auth_user.created_at if hasattr(auth_user, 'created_at') else None,
                "updated_at": auth_user.created_at if hasattr(auth_user, 'created_at') else None
            }
            
            print(f"Inserting user data into users table: {profile_data}")
            
            # First check if profile exists
            existing_profile = db.client.table('users').select('id').eq('id', auth_user.id).execute()
            if existing_profile.data:
                raise HTTPException(status_code=400, detail="User profile already exists")
            
            # Insert the profile data
            insert_result = db.client.table('users').insert(profile_data).execute()
            
            if not insert_result.data:
                # Clean up auth user if profile creation failed
                try:
                    await db.client.auth.admin.delete_user(auth_user.id)
                except Exception as cleanup_error:
                    print(f"Warning: Could not cleanup auth user after profile creation failed: {cleanup_error}")
                raise HTTPException(status_code=500, detail="Failed to create user profile")
            
            # Fetch the created user to verify and get all fields
            fetch_result = db.client.table('users').select('*').eq('id', auth_user.id).execute()
            
            if not fetch_result.data:
                raise HTTPException(status_code=500, detail="Failed to fetch created user profile")
            
            db_user = fetch_result.data[0]
            print(f"User profile created successfully: {db_user}")
            
            return UserProfile(
                id=db_user["id"],
                username=db_user["username"],
                email=db_user["email"],
                created_at=db_user["created_at"],
                updated_at=db_user["updated_at"]
            )
            
        except Exception as db_error:
            print(f"Error during user creation: {str(db_error)}")
            if "duplicate key" in str(db_error).lower():
                raise HTTPException(status_code=400, detail="Username already taken")
            # Try to clean up auth user if profile creation failed
            if 'auth_user' in locals():
                try:
                    print("Attempting to cleanup auth user")
                    await db.client.auth.admin.delete_user(auth_user.id)
                except Exception as cleanup_error:
                    print(f"Warning: Could not cleanup auth user: {cleanup_error}")
            raise
            
    except HTTPException:
        raise
    except Exception as e:
        error_msg = str(e).lower()
        print(f"Registration error: {error_msg}")
        if "already registered" in error_msg or "user already exists" in error_msg:
            raise HTTPException(status_code=400, detail="Email already registered")
        if "invalid email" in error_msg or "email error" in error_msg:
            raise HTTPException(status_code=400, detail="Invalid email format")
        if "password" in error_msg:
            raise HTTPException(status_code=400, detail="Invalid password format")
        if "username" in error_msg:
            raise HTTPException(status_code=400, detail="Username is invalid or already taken")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/login")
async def login(user: UserLogin, db = Depends(get_db)):
    try:
        print(f"Login attempt for email: {user.email}")
        response = None
        
        # First try service role client
        try:
            service_response = db.client.auth.sign_in_with_password({
                "email": user.email,
                "password": user.password,
            })
            if service_response and service_response.user:
                response = service_response
                print("Service role sign in successful")
        except Exception as service_error:
            print(f"Service role sign in failed: {str(service_error)}")
            
        # If service role failed, try regular auth
        if not response:
            try:
                auth_response = db.auth_client.auth.sign_in_with_password({
                    "email": user.email,
                    "password": user.password
                })
                response = auth_response
                print("Regular auth sign in successful")
            except Exception as auth_error:
                print(f"Auth error: {str(auth_error)}")
                error_msg = str(auth_error).lower()
                if "email not confirmed" in error_msg:
                    raise HTTPException(status_code=401, detail="Please verify your email address")
                if "invalid credentials" in error_msg:
                    raise HTTPException(status_code=401, detail="Invalid email or password")
                if "rate limit" in error_msg:
                    raise HTTPException(status_code=429, detail="Too many attempts. Please try again later")
                raise HTTPException(status_code=401, detail="Authentication failed")
            
        if not response or not response.user:
            print("No valid response or user after auth attempts")
            raise HTTPException(status_code=401, detail="Authentication failed")
            
        print(f"User authenticated successfully: {response.user.email}")
        
        # Get user profile from database using service client for RLS bypass
        try:
            user_profile = db.client.table('users').select('*').eq('id', response.user.id).execute()
            if user_profile.data:
                profile_data = user_profile.data[0]
                print("Found existing user profile")
            else:
                print(f"No profile found for user {response.user.id} - creating default profile")
                # Create a default profile if none exists
                profile_data = {
                    "id": response.user.id,
                    "email": response.user.email,
                    "username": response.user.email.split('@')[0],
                    "created_at": datetime.utcnow().isoformat(),
                    "updated_at": datetime.utcnow().isoformat()
                }
                insert_result = db.insert("users", profile_data)
                if insert_result:
                    profile_data = insert_result
                    print("Created new user profile")
                
        except Exception as db_error:
            print(f"Database error fetching/creating user profile: {str(db_error)}")
            profile_data = {
                "id": response.user.id,
                "email": response.user.email,
                "username": response.user.email.split('@')[0]
            }
            
        result = {
            "message": "Login successful",
            "user": profile_data,
            "session": response.session if hasattr(response, 'session') else None
        }
        print(f"Returning successful login response for user: {profile_data.get('email')}")
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Unexpected error during login: {str(e)}")
        raise HTTPException(status_code=500, detail="An unexpected error occurred")
