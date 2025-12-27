import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true,
});

// Add request interceptor to include auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Add response interceptor to handle token refresh
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const refreshToken = localStorage.getItem('refresh_token');
                if (refreshToken) {
                    const response = await axios.post(
                        `${API_BASE_URL}/api/auth/token/refresh/`,
                        { refresh: refreshToken }
                    );

                    const { access } = response.data;
                    localStorage.setItem('access_token', access);

                    originalRequest.headers.Authorization = `Bearer ${access}`;
                    return api(originalRequest);
                }
            } catch (refreshError) {
                // Refresh failed, clear tokens and redirect to login
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
                window.location.href = '/login';
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export interface User {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    role: 'patient' | 'doctor' | 'staff';
    phone?: string;
    full_name?: string;
    date_of_birth?: string;
    gender?: 'male' | 'female' | 'other';
    address?: string;
    insurance_provider?: string;
    insurance_policy_number?: string;
    insurance_expiry?: string;
    emergency_contact_name?: string;
    emergency_contact_phone?: string;
    emergency_contact_relationship?: string;
    communication_preferences?: string;
    behavioral_notes?: string;
    medical_alerts?: string;
    current_diagnosis?: string;
}

export interface UserMinimal {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
    full_name: string;
    role: 'patient' | 'doctor' | 'staff';
    phone?: string;
}

export type AppointmentStatus = 'scheduled' | 'checked_in' | 'waiting' | 'in_session' | 'completed' | 'no_show' | 'cancelled';
export type AppointmentSource = 'online' | 'offline';

export interface Appointment {
    id: number;
    source: AppointmentSource;
    source_display: string;
    patient: number;
    patient_details: UserMinimal;
    doctor: number;
    doctor_details: UserMinimal;
    appointment_date: string;
    start_time: string;
    end_time: string;
    status: AppointmentStatus;
    status_display: string;
    notes?: string;
    created_at: string;
    updated_at: string;
}

export interface AppointmentCreate {
    patient: number;
    doctor: number;
    appointment_date: string;
    start_time: string;
    end_time: string;
    notes?: string;
}

export interface TimelineItem {
    id: string;
    type: 'visit' | 'note' | 'media' | 'admin' | 'treatment_plan';
    timestamp: string;
    author_id: number;
    author_name: string;
    author_role: string;
    related_id: number;
    data: Record<string, unknown>;
}

export interface TimelineResponse {
    patient_id: number;
    items: TimelineItem[];
    count: number;
    offset: number;
    limit: number;
}

export interface PatientAlert {
    id: string;
    type: 'warning' | 'info' | 'error';
    message: string;
    severity: number;
    related_type?: string;
    related_id?: number;
}

export interface PatientSummary {
    patient: {
        id: number;
        username: string;
        first_name: string;
        last_name: string;
        full_name: string;
        email: string;
        phone?: string;
        date_of_birth?: string;
        gender?: string;
        medical_alerts?: string;
        current_diagnosis?: string;
    };
    last_visit?: {
        id: number;
        date: string;
        doctor_name: string;
    };
    next_appointment?: {
        id: number;
        date: string;
        time: string;
        doctor_name: string;
    };
    active_treatment_plan?: {
        id: number;
        title: string;
        diagnosis?: string;
        goals?: string;
    };
    assigned_doctors: Array<{
        id: number;
        name: string;
    }>;
    alerts: PatientAlert[];
}

export interface ClinicalNote {
    id: number;
    patient: number;
    appointment?: number;
    author: number;
    author_details: UserMinimal;
    subjective?: string;
    objective?: string;
    assessment?: string;
    plan?: string;
    diagnosis?: string;
    pain_scale?: number;
    rom_notes?: string;
    strength_notes?: string;
    exercise_prescription?: string;
    progress_notes?: string;
    is_finalized: boolean;
    version: number;
    parent_note?: number;
    created_at: string;
    updated_at: string;
}

export interface ClinicalNoteCreate {
    appointment?: number;
    subjective?: string;
    objective?: string;
    assessment?: string;
    plan?: string;
    diagnosis?: string;
    pain_scale?: number;
    rom_notes?: string;
    strength_notes?: string;
    exercise_prescription?: string;
    progress_notes?: string;
}

export interface PatientMedia {
    id: number;
    patient: number;
    appointment?: number;
    clinical_note?: number;
    uploaded_by: number;
    uploaded_by_details: UserMinimal;
    file: string;
    file_url: string;
    media_type: string;
    media_type_display: string;
    title?: string;
    tags: string[];
    annotations: Record<string, unknown>;
    created_at: string;
    updated_at: string;
}

export interface TreatmentPlan {
    id: number;
    patient: number;
    doctor: number;
    doctor_details: UserMinimal;
    title: string;
    diagnosis: string;
    goals: string;
    interventions?: string;
    frequency?: string;
    duration?: string;
    status: 'active' | 'completed' | 'suspended' | 'cancelled';
    status_display: string;
    start_date: string;
    end_date?: string;
    discharge_summary?: string;
    created_at: string;
    updated_at: string;
}

export interface TreatmentPlanCreate {
    title: string;
    diagnosis: string;
    goals: string;
    interventions?: string;
    frequency?: string;
    duration?: string;
    start_date: string;
    end_date?: string;
}

export interface AdministrativeEvent {
    id: number;
    patient: number;
    created_by: number;
    created_by_details: UserMinimal;
    event_type: string;
    event_type_display: string;
    description: string;
    metadata: Record<string, unknown>;
    created_at: string;
}

export interface LoginCredentials {
    username: string;
    password: string;
}

export interface RegisterData {
    username: string;
    email: string;
    password1: string;
    password2: string;
    first_name?: string;
    last_name?: string;
    role?: 'patient' | 'doctor' | 'staff';
    phone?: string;
}

export const authAPI = {
    async login(credentials: LoginCredentials) {
        const response = await api.post('/api/auth/login/', credentials);
        return response.data;
    },

    async register(data: RegisterData) {
        const response = await api.post('/api/auth/registration/', data);
        return response.data;
    },

    async logout() {
        const response = await api.post('/api/auth/logout/');
        return response.data;
    },

    async getCurrentUser(): Promise<User> {
        const response = await api.get('/api/user/profile/');
        return response.data;
    },

    async getUserDetails(): Promise<User> {
        const response = await api.get('/api/auth/user/');
        return response.data;
    },
};

export const appointmentsAPI = {
    async list(filters?: { status?: string; appointment_date?: string }): Promise<Appointment[]> {
        const params = new URLSearchParams();
        if (filters?.status) params.append('status', filters.status);
        if (filters?.appointment_date) params.append('appointment_date', filters.appointment_date);
        const response = await api.get(`/api/appointments/?${params.toString()}`);
        return response.data;
    },

    async get(id: number): Promise<Appointment> {
        const response = await api.get(`/api/appointments/${id}/`);
        return response.data;
    },

    async create(data: AppointmentCreate): Promise<Appointment> {
        const response = await api.post('/api/appointments/', data);
        return response.data;
    },

    async update(id: number, data: Partial<AppointmentCreate>): Promise<Appointment> {
        const response = await api.patch(`/api/appointments/${id}/`, data);
        return response.data;
    },

    async delete(id: number): Promise<void> {
        await api.delete(`/api/appointments/${id}/`);
    },

    async cancel(id: number): Promise<Appointment> {
        const response = await api.post(`/api/appointments/${id}/cancel/`);
        return response.data;
    },

    async complete(id: number): Promise<Appointment> {
        const response = await api.post(`/api/appointments/${id}/complete/`);
        return response.data;
    },

    async checkIn(id: number): Promise<Appointment> {
        const response = await api.post(`/api/appointments/${id}/check_in/`);
        return response.data;
    },

    async startWaiting(id: number): Promise<Appointment> {
        const response = await api.post(`/api/appointments/${id}/start_waiting/`);
        return response.data;
    },

    async startSession(id: number): Promise<Appointment> {
        const response = await api.post(`/api/appointments/${id}/start_session/`);
        return response.data;
    },

    async noShow(id: number): Promise<Appointment> {
        const response = await api.post(`/api/appointments/${id}/no_show/`);
        return response.data;
    },

    async updateStatus(id: number, status: AppointmentStatus): Promise<Appointment> {
        const response = await api.post(`/api/appointments/${id}/update_status/`, { status });
        return response.data;
    },
};

export const usersAPI = {
    async getPatients(): Promise<UserMinimal[]> {
        const response = await api.get('/api/patients-list/');
        return response.data;
    },

    async getDoctors(): Promise<UserMinimal[]> {
        const response = await api.get('/api/doctors/');
        return response.data;
    },
};

export const patientsAPI = {
    async list(filters?: { search?: string }): Promise<User[]> {
        const params = new URLSearchParams();
        if (filters?.search) params.append('search', filters.search);
        const response = await api.get(`/api/patients/?${params.toString()}`);
        return response.data;
    },

    async get(id: number): Promise<User> {
        const response = await api.get(`/api/patients/${id}/`);
        return response.data;
    },

    async create(data: Partial<User> & { password?: string }): Promise<User> {
        const response = await api.post('/api/patients/', data);
        return response.data;
    },

    async update(id: number, data: Partial<User>): Promise<User> {
        const response = await api.patch(`/api/patients/${id}/`, data);
        return response.data;
    },

    async delete(id: number): Promise<void> {
        await api.delete(`/api/patients/${id}/`);
    },

    // Timeline and Summary
    async getTimeline(id: number, options?: { limit?: number; offset?: number; types?: string[] }): Promise<TimelineResponse> {
        const params = new URLSearchParams();
        if (options?.limit) params.append('limit', String(options.limit));
        if (options?.offset) params.append('offset', String(options.offset));
        if (options?.types) options.types.forEach(t => params.append('type', t));
        const response = await api.get(`/api/patients/${id}/timeline/?${params.toString()}`);
        return response.data;
    },

    async getSummary(id: number): Promise<PatientSummary> {
        const response = await api.get(`/api/patients/${id}/summary/`);
        return response.data;
    },

    // Clinical Notes
    async getNotes(id: number): Promise<ClinicalNote[]> {
        const response = await api.get(`/api/patients/${id}/notes/`);
        return response.data;
    },

    async createNote(id: number, data: ClinicalNoteCreate): Promise<ClinicalNote> {
        const response = await api.post(`/api/patients/${id}/notes/`, data);
        return response.data;
    },

    // Media
    async getMedia(id: number): Promise<PatientMedia[]> {
        const response = await api.get(`/api/patients/${id}/media/`);
        return response.data;
    },

    async uploadMedia(id: number, file: File, data: { media_type: string; title?: string; tags?: string[] }): Promise<PatientMedia> {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('media_type', data.media_type);
        if (data.title) formData.append('title', data.title);
        if (data.tags) formData.append('tags', JSON.stringify(data.tags));
        const response = await api.post(`/api/patients/${id}/media/`, formData, {
            headers: {
                'Content-Type': undefined,
            },
        });
        return response.data;
    },

    // Treatment Plans
    async getTreatmentPlans(id: number): Promise<TreatmentPlan[]> {
        const response = await api.get(`/api/patients/${id}/treatment_plans/`);
        return response.data;
    },

    async createTreatmentPlan(id: number, data: TreatmentPlanCreate): Promise<TreatmentPlan> {
        const response = await api.post(`/api/patients/${id}/treatment_plans/`, data);
        return response.data;
    },

    // Administrative Events
    async getAdminEvents(id: number): Promise<AdministrativeEvent[]> {
        const response = await api.get(`/api/patients/${id}/admin_events/`);
        return response.data;
    },

    async createAdminEvent(id: number, data: { event_type: string; description: string; metadata?: Record<string, unknown> }): Promise<AdministrativeEvent> {
        const response = await api.post(`/api/patients/${id}/admin_events/`, data);
        return response.data;
    },
};

