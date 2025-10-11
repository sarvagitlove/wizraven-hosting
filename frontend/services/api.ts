import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

function buildAuthHeaders(existing: Record<string, string> = {}) {
  try {
    const sessRaw = typeof window !== 'undefined' ? localStorage.getItem('session') : null
    if (sessRaw) {
      const sess = JSON.parse(sessRaw)
      const token = sess?.access_token || sess?.accessToken || sess?.token
      if (token) {
        return { ...existing, Authorization: `Bearer ${token}` }
      }
    }
  } catch (e) {
    // ignore
  }
  return existing
}

export interface Message {
  content: string;
  context?: Record<string, any>;
}

export interface AgentResponse {
  agent_type: string;
  content: string;
  metadata?: Record<string, any>;
}

export const analyzeInteractive = async (message: Message): Promise<AgentResponse[]> => {
  try {
    let headers: Record<string, string> = {}
    try {
      const key = localStorage.getItem('cerebras_api_key');
      if (key) headers['X-Cerebras-Api-Key'] = key;
    } catch (e) {}
    headers = buildAuthHeaders(headers)
    const response = await axios.post(`${API_URL}/api/analyze/interactive`, message, { headers });
    return response.data;
  } catch (error) {
    console.error('Error in analyzeInteractive:', error);
    throw error;
  }
};

export const analyzeLogs = async (message: Message): Promise<AgentResponse[]> => {
  try {
    let headers: Record<string, string> = {}
    try {
      const key = localStorage.getItem('cerebras_api_key');
      if (key) headers['X-Cerebras-Api-Key'] = key;
    } catch (e) {}
    headers = buildAuthHeaders(headers)
    const response = await axios.post(`${API_URL}/api/analyze`, message, { headers });
    return response.data;
  } catch (error) {
    console.error('Error in analyzeLogs:', error);
    throw error;
  }
};

// Auth interfaces
export interface RegisterData {
  email: string;
  password: string;
  username: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  created_at?: string;
  updated_at?: string;
}

export interface LoginResponse {
  message: string;
  user: UserProfile;
  session: any; // You can type this more specifically if needed
}

export const register = async (data: RegisterData): Promise<UserProfile> => {
  try {
    const response = await axios.post(`${API_URL}/api/register`, data);
    return response.data;
  } catch (error) {
    console.error('Error in register:', error);
    throw error;
  }
};

export const login = async (data: LoginData): Promise<LoginResponse> => {
  try {
    const response = await axios.post(`${API_URL}/api/login`, data);
    return response.data;
  } catch (error) {
    console.error('Error in login:', error);
    throw error;
  }
};

export const queryKnowledgeBase = async (message: Message): Promise<AgentResponse[]> => {
  try {
    let headers: Record<string, string> = {}
    try {
      const key = localStorage.getItem('cerebras_api_key');
      if (key) headers['X-Cerebras-Api-Key'] = key;
    } catch (e) {}
    headers = buildAuthHeaders(headers)
    const response = await axios.post(`${API_URL}/api/query`, message, { headers });
    return response.data;
  } catch (error) {
    console.error('Error in queryKnowledgeBase:', error);
    throw error;
  }
};