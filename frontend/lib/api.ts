// lib/api.ts
export const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:4500/api/v1';

export interface RegisterPayload {
  fullName: string;
  email: string;
  passwordHash: string;
  userRole: 'Doctor' | 'Receptionist';
  description?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResponse {
  user?: {
    id: string;
    fullName: string;
    email: string;
    userRole: 'Doctor' | 'Receptionist';
  };
}

// ----------------------
// REGISTER USER
// ----------------------
export async function registerUser(payload: RegisterPayload) {
  const res = await fetch(`${API_BASE}/user/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || 'Registration failed');
  }

  return res.json();
}

// ----------------------
// LOGIN USER
// ----------------------
export async function loginUser(payload: LoginPayload): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE}/user/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || 'Login failed');
  }

  return res.json();
}
