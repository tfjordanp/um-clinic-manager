// lib/api.ts
import axios, { AxiosRequestConfig } from 'axios';

export const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:4500/api/v1';

// --- Type Definitions (Unchanged) ---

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
    token: string,
    user: {
        id: string;
        fullName: string;
        email: string;
        userRole: 'Doctor' | 'Receptionist';
    };
}

export interface Patient { id: string; firstName: string; lastName: string; contactNumber?: string; dateOfBirth?: string; registeredAt: string; }
export interface Token { _id: string; patientRef: Patient; doctorRef: { id: string; fullName: string }; status: string; paymentStatus?: string; totalAmount?: number; }
export interface User {
    id:string;
    email: string;
    userRole: 'Doctor' | 'Receptionist';
    fullName: string;
    avatarUrl: string;
    createdAt: Date;
    lastLogin: Date;
    description: string;
};
/**
 * Helper function to extract and format error messages from Axios responses.
 */
const handleError = (error: any, defaultMessage: string): Error => {
    // Axios errors often have a response object attached
    const message = error.response?.data?.message || defaultMessage;
    return new Error(message);
}

// ----------------------
// REGISTER USER
// ----------------------
export async function registerUser(payload: RegisterPayload) {
    try {
        // Axios handles the POST request and content-type automatically
        const { data } = await axios.post(`${API_BASE}/user/register`, payload);
        return data;
    } catch (error) {
        throw handleError(error, 'Registration failed');
    }
}

// ----------------------
// LOGIN USER
// ----------------------
export async function loginUser(payload: LoginPayload): Promise<AuthResponse> {
    try {
        // Axios handles the POST request and throws error on 4xx/5xx status
        const { data } = await axios.post(`${API_BASE}/user/login`, payload);
        return data;
    } catch (error) {
        throw handleError(error, 'Login failed');
    }
}


/**
 * Helper function to create the Axios configuration with the Authorization header.
 */
const getConfig = (token: string): AxiosRequestConfig => ({
    headers: {
        Authorization: `Bearer ${token}`,
    },
});

export async function logoutUser(token: string): Promise<void> {
    try {
        // Axios handles the POST request and throws error on 4xx/5xx status
        const { data } = await axios.post(`${API_BASE}/user/logout`,null, getConfig(token));
        return data;
    } catch (error) {
        throw handleError(error, 'Logout failed');
    }
}

export async function fetchDoctors(token: string): Promise<User[]> {
    try {
        // Axios handles the POST request and throws error on 4xx/5xx status
        const { data } = await axios.get(`${API_BASE}/user/doctors`, getConfig(token));
        return data.map((d:any)=>({...d,id:d._id}));
    } catch (error) {
        throw handleError(error,'');
    }
}


// Patients
export const fetchPatients = async (token: string, name?: string): Promise<Patient[]> => {
    try {
        const url = name ? `${API_BASE}/patients/search?name=${name}` : `${API_BASE}/patients/search`;
        const { data } = await axios.get(url, getConfig(token)); 
        return data;
    } catch (error) {
        throw handleError(error, 'Failed to fetch patients');
    }
};

export const createPatient = async (
    token: string,
    payload: { firstName: string; lastName: string; contactNumber?: string; dateOfBirth?: string; address?: string }
) => {
    try {
        const { data } = await axios.post(`${API_BASE}/patients`, payload, getConfig(token));
        return data;
    } catch (error) {
        throw handleError(error, 'Failed to create patient');
    }
};

// Tokens / Appointments
export const createToken = async (
    token: string,
    payload: { patientId: string; doctorId: string }
) => {
    try {
        const { data } = await axios.post(`${API_BASE}/tokens`, payload, getConfig(token));
        return data;
    } catch (error) {
        throw handleError(error, 'Failed to create token');
    }
};

export const updateTokenBilling = async (
    token: string,
    tokenId: string,
    paymentStatus: string,
    totalAmount?: number
) => {
    try {
        const payload = { paymentStatus, totalAmount };
        const { data } = await axios.put(`${API_BASE}/tokens/${tokenId}/billing`, payload, getConfig(token));
        return data;
    } catch (error) {
        throw handleError(error, 'Failed to update token billing');
    }
};

// Fetch all tokens/appointments for receptionist dashboard
export const fetchAppointments = async (token: string): Promise<Token[]> => {
    try {
        const { data } = await axios.get(`${API_BASE}/tokens/`, getConfig(token));
        return data;
    } catch (error) {
        throw handleError(error, 'Failed to fetch appointments');
    }
};

export const fetchAppointmentsQueue = async (token: string): Promise<Token[]> => {
    try {
        const { data } = await axios.get(`${API_BASE}/tokens/queue`, getConfig(token));
        return data;
    } catch (error) {
        throw handleError(error, 'Failed to fetch appointments');
    }
};

export interface Prescription {
  id: string;
  token: Token;
  prescriptionDetails: string;
}

export interface CreatePrescriptionPayload {
  tokenId: string;
  prescriptionDetails: string;
}

export const fetchPrescriptions = async (token: string): Promise<Prescription[]> => {
  try {
    const { data } = await axios.get(`${API_BASE}/prescriptions/history`, getConfig(token));
    return data;
  } catch (error: any) {
    throw handleError(error, "Failed to fetch prescriptions");
  }
};

export const createPrescription = async (
  token: string,
  payload: CreatePrescriptionPayload
): Promise<Prescription> => {
  try {
    const { data } = await axios.post(`${API_BASE}/prescriptions`, payload, getConfig(token));
    return data;
  } catch (error: any) {
    throw handleError(error, "Failed to create prescription");
  }
};