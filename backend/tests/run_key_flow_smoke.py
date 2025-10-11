"""Smoke-run key flow without pytest (helpful when pytest plugins fail).

This script uses TestClient and a dummy Supabase storage to exercise:
- POST /api/settings/key (save)
- GET /api/settings/key (metadata)
- POST /api/chat with payload api_key
- POST /api/chat with server fallback
- DELETE /api/settings/key
"""
import os
import json
from fastapi.testclient import TestClient

from app import main


# Simple in-memory dummy table implementation (same logic as tests)
class DummyTable:
    def __init__(self, storage):
        self.storage = storage

    def select(self, *args, **kwargs):
        class Q:
            def __init__(self, storage):
                self.storage = storage
                self._query = None

            def eq(self, key, val):
                self._query = (key, val)
                return self

            def execute(self):
                _, val = self._query
                data = self.storage.get(val)
                class R:
                    def __init__(self, data):
                        self.data = [data] if data else []
                return R(data)

        return Q(self.storage)

    def insert(self, data):
        class Q:
            def __init__(self, storage, data):
                self.storage = storage
                self.data = data

            def execute(self):
                self.storage[self.data['user_id']] = self.data
                class R:
                    pass
                r = R()
                r.data = [self.data]
                return r

        return Q(self.storage, data)

    def update(self, data):
        class Q:
            def __init__(self, storage, data):
                self.storage = storage
                self.data = data
                self._query = None

            def eq(self, key, val):
                self._query = val
                return self

            def execute(self):
                uid = self._query
                if uid in self.storage:
                    self.storage[uid].update(self.data)
                class R:
                    pass
                r = R(); r.data = [self.storage.get(uid)]
                return r

        return Q(self.storage, data)

    def delete(self):
        class Q:
            def __init__(self, storage):
                self.storage = storage
                self._query = None

            def eq(self, key, val):
                self._query = val
                return self

            def execute(self):
                uid = self._query
                if uid in self.storage:
                    del self.storage[uid]
                class R:
                    pass
                r = R(); r.data = []
                return r

        return Q(self.storage)


class DummyClient:
    def __init__(self, storage):
        self.storage = storage

    def table(self, name):
        return DummyTable(self.storage)


def setup_dummy_supabase():
    storage = {}
    main.supabase = DummyClient(storage)
    # simple token -> user mapping helper for smoke runs
    def _mock_get_user_from_token(token):
        try:
            if not token: return None
            if token.startswith('token-'):
                uid = token.split('-', 1)[1]
                return {'id': uid}
        except Exception:
            return None
    main.supabase.get_user_from_token = _mock_get_user_from_token
    return storage


def run():
    storage = setup_dummy_supabase()

    # Ensure ENCRYPTION_KEY present
    try:
        from cryptography.fernet import Fernet
        key = Fernet.generate_key().decode()
        os.environ['ENCRYPTION_KEY'] = key
    except Exception:
        print('cryptography not available; Save-on-server will be rejected')
        if 'ENCRYPTION_KEY' in os.environ:
            del os.environ['ENCRYPTION_KEY']

    client = TestClient(main.app)

    user_id = 'smoke_user'
    headers = {'x-user-id': user_id, 'Authorization': 'Bearer token-smoke_user'}

    print('\n1) Try saving key (with consent)')
    r = client.post('/api/settings/key', headers=headers, json={'api_key': 'sk-smoke-123', 'consent': True})
    print('Status:', r.status_code, 'Body:', r.text)

    print('\n2) GET metadata')
    r = client.get('/api/settings/key', headers=headers)
    print('Status:', r.status_code, 'Body:', r.text)

    print('\n3) POST /api/chat with payload key')
    r = client.post('/api/chat', json={'text': 'hello', 'api_key': 'sk-inline'})
    print('Status:', r.status_code, 'Body:', r.text)

    print('\n4) POST /api/chat with saved key (no payload, provide user header)')
    r = client.post('/api/chat', headers=headers, json={'text': 'hello saved'})
    print('Status:', r.status_code, 'Body:', r.text)

    print('\n5) POST /api/chat with server fallback (set CEREBRAS_API_KEY and no headers)')
    os.environ['CEREBRAS_API_KEY'] = 'server-smoke'
    r = client.post('/api/chat', json={'text': 'hello server'})
    print('Status:', r.status_code, 'Body:', r.text)

    print('\n6) DELETE saved key')
    r = client.delete('/api/settings/key', headers=headers)
    print('Status:', r.status_code, 'Body:', r.text)

    print('\n7) GET metadata after delete')
    r = client.get('/api/settings/key', headers=headers)
    print('Status:', r.status_code, 'Body:', r.text)


if __name__ == '__main__':
    run()
