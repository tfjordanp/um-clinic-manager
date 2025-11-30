// lib/api.ts
export const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:4500/api/v1';

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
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

import axios from 'axios';

export interface Patient { id: string; firstName: string; lastName: string; contactNumber?: string; dateOfBirth?: string; registeredAt: string; }
export interface Token { id: string; patient: Patient; doctor: { id: string; fullName: string }; status: string; paymentStatus?: string; totalAmount?: number; }

// Patients
export const fetchPatients = async (name?: string): Promise<Patient[]> => {
  const url = name ? `${API_BASE}/patients/search?name=${name}` : `${API_BASE}/patients/search`;
  const { data } = await axios.get(url);
  return data;
};

export const createPatient = async (payload: { firstName: string; lastName: string; contactNumber?: string; dateOfBirth?: string; address?: string }) => {
  const { data } = await axios.post(`${API_BASE}/patients`, payload);
  return data;
};

// Tokens / Appointments
export const createToken = async (payload: { patientId: string; doctorId: string }) => {
  const { data } = await axios.post(`${API_BASE}/tokens`, payload);
  return data;
};

export const updateTokenBilling = async (tokenId: string, paymentStatus: string, totalAmount?: number) => {
  const { data } = await axios.put(`${API_BASE}/tokens/${tokenId}/billing`, { paymentStatus, totalAmount });
  return data;
};

// Fetch all tokens/appointments for receptionist dashboard
export const fetchAppointments = async (): Promise<Token[]> => {
  try {
    const { data } = await axios.get(`${API_BASE}/tokens/`); 
    // Backend should return tokens with populated patient & doctor info
    return data;
  } catch (err: any) {
    console.error("Error fetching appointments:", err);
    throw new Error(err.response?.data?.message || "Failed to fetch appointments");
  }
};