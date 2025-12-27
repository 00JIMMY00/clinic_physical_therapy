'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import {
    appointmentsAPI,
    patientsAPI,
    usersAPI,
    Appointment,
    AppointmentCreate,
    AppointmentStatus,
    UserMinimal,
    User
} from '@/lib/api';
import styles from './appointments.module.css';

// Status configuration for display
const STATUS_CONFIG: Record<AppointmentStatus, { label: string; color: string; bgColor: string }> = {
    scheduled: { label: 'Scheduled', color: 'statusScheduled', bgColor: 'bgScheduled' },
    checked_in: { label: 'Checked In', color: 'statusCheckedIn', bgColor: 'bgCheckedIn' },
    waiting: { label: 'Waiting', color: 'statusWaiting', bgColor: 'bgWaiting' },
    in_session: { label: 'In Session', color: 'statusInSession', bgColor: 'bgInSession' },
    completed: { label: 'Completed', color: 'statusCompleted', bgColor: 'bgCompleted' },
    no_show: { label: 'No Show', color: 'statusNoShow', bgColor: 'bgNoShow' },
    cancelled: { label: 'Cancelled', color: 'statusCancelled', bgColor: 'bgCancelled' },
};

// Queue column order for Kanban view
const QUEUE_COLUMNS: AppointmentStatus[] = ['scheduled', 'checked_in', 'waiting', 'in_session', 'completed'];

type ViewMode = 'queue' | 'list';

export default function AppointmentsPage() {
    const { user } = useAuth();
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [patients, setPatients] = useState<UserMinimal[]>([]);
    const [doctors, setDoctors] = useState<UserMinimal[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // View controls
    const [viewMode, setViewMode] = useState<ViewMode>('queue');
    const [filterStatus, setFilterStatus] = useState<string>('');
    const [filterDate, setFilterDate] = useState<string>(new Date().toISOString().split('T')[0]);

    // Modal state
    const [showModal, setShowModal] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    // Patient lookup state
    const [patientSearch, setPatientSearch] = useState('');
    const [searchResults, setSearchResults] = useState<User[]>([]);
    const [selectedPatient, setSelectedPatient] = useState<User | null>(null);
    const [showNewPatientForm, setShowNewPatientForm] = useState(false);
    const [isSearching, setIsSearching] = useState(false);

    // New patient inline form
    const [newPatientData, setNewPatientData] = useState({
        first_name: '',
        last_name: '',
        phone: '',
        email: '',
    });

    // Appointment form
    const [formData, setFormData] = useState<AppointmentCreate>({
        patient: 0,
        doctor: 0,
        appointment_date: filterDate,
        start_time: '',
        end_time: '',
        notes: '',
    });

    useEffect(() => {
        loadData();
    }, [filterStatus, filterDate]);

    const loadData = async () => {
        try {
            setLoading(true);
            setError(null);

            const filters: Record<string, string> = {};
            if (filterStatus) filters.status = filterStatus;
            if (filterDate) filters.appointment_date = filterDate;

            const [appointmentsData, patientsData, doctorsData] = await Promise.all([
                appointmentsAPI.list(filters),
                usersAPI.getPatients(),
                usersAPI.getDoctors(),
            ]);

            setAppointments(appointmentsData);
            setPatients(patientsData);
            setDoctors(doctorsData);
        } catch (err) {
            console.error('Failed to load data:', err);
            setError('Failed to load appointments. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Patient search with debounce
    useEffect(() => {
        const searchPatients = async () => {
            if (patientSearch.length < 2) {
                setSearchResults([]);
                return;
            }

            setIsSearching(true);
            try {
                const results = await patientsAPI.list({ search: patientSearch });
                setSearchResults(results);
            } catch (err) {
                console.error('Patient search failed:', err);
            } finally {
                setIsSearching(false);
            }
        };

        const debounce = setTimeout(searchPatients, 300);
        return () => clearTimeout(debounce);
    }, [patientSearch]);

    // Group appointments by status for queue view
    const appointmentsByStatus = useMemo(() => {
        const grouped: Record<AppointmentStatus, Appointment[]> = {
            scheduled: [],
            checked_in: [],
            waiting: [],
            in_session: [],
            completed: [],
            no_show: [],
            cancelled: [],
        };

        appointments.forEach(apt => {
            if (grouped[apt.status]) {
                grouped[apt.status].push(apt);
            }
        });

        // Sort each group by start_time
        Object.keys(grouped).forEach(status => {
            grouped[status as AppointmentStatus].sort((a, b) =>
                a.start_time.localeCompare(b.start_time)
            );
        });

        return grouped;
    }, [appointments]);

    const handleSelectPatient = (patient: User) => {
        setSelectedPatient(patient);
        setFormData(prev => ({ ...prev, patient: patient.id }));
        setPatientSearch('');
        setSearchResults([]);
        setShowNewPatientForm(false);
    };

    const handleClearPatient = () => {
        setSelectedPatient(null);
        setFormData(prev => ({ ...prev, patient: 0 }));
    };

    const handleCreateNewPatient = async () => {
        if (!newPatientData.first_name || !newPatientData.phone) {
            setFormError('Patient name and phone are required.');
            return;
        }

        try {
            const newPatient = await patientsAPI.create({
                username: `patient_${Date.now()}`,
                first_name: newPatientData.first_name,
                last_name: newPatientData.last_name,
                phone: newPatientData.phone,
                email: newPatientData.email || undefined,
                password: `temp_${Date.now()}`,
            });

            handleSelectPatient(newPatient);
            setNewPatientData({ first_name: '', last_name: '', phone: '', email: '' });
        } catch (err: any) {
            console.error('Failed to create patient:', err);
            setFormError(err.response?.data?.detail || 'Failed to create patient.');
        }
    };

    const handleCreateAppointment = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormError(null);

        if (!selectedPatient) {
            setFormError('Please select or create a patient.');
            return;
        }

        if (!formData.doctor) {
            setFormError('Please select a doctor.');
            return;
        }

        setSubmitting(true);

        try {
            await appointmentsAPI.create({
                ...formData,
                patient: selectedPatient.id,
            });

            // Reset form
            setShowModal(false);
            setFormData({
                patient: 0,
                doctor: 0,
                appointment_date: filterDate,
                start_time: '',
                end_time: '',
                notes: '',
            });
            setSelectedPatient(null);
            setPatientSearch('');
            setShowNewPatientForm(false);

            await loadData();
        } catch (err: any) {
            console.error('Failed to create appointment:', err);
            const errorData = err.response?.data;
            if (typeof errorData === 'object') {
                const messages = Object.entries(errorData)
                    .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
                    .join('\n');
                setFormError(messages);
            } else {
                setFormError('Failed to create appointment.');
            }
        } finally {
            setSubmitting(false);
        }
    };

    const handleStatusChange = async (appointmentId: number, action: string) => {
        try {
            switch (action) {
                case 'check_in':
                    await appointmentsAPI.checkIn(appointmentId);
                    break;
                case 'start_waiting':
                    await appointmentsAPI.startWaiting(appointmentId);
                    break;
                case 'start_session':
                    await appointmentsAPI.startSession(appointmentId);
                    break;
                case 'complete':
                    await appointmentsAPI.complete(appointmentId);
                    break;
                case 'cancel':
                    if (!confirm('Are you sure you want to cancel this appointment?')) return;
                    await appointmentsAPI.cancel(appointmentId);
                    break;
                case 'no_show':
                    if (!confirm('Mark this patient as No Show?')) return;
                    await appointmentsAPI.noShow(appointmentId);
                    break;
            }
            await loadData();
        } catch (err: any) {
            console.error('Status change failed:', err);
            alert(err.response?.data?.error || 'Failed to update appointment status.');
        }
    };

    const formatTime = (timeStr: string) => {
        const [hours, minutes] = timeStr.split(':');
        const date = new Date();
        date.setHours(parseInt(hours), parseInt(minutes));
        return date.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
        });
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
        });
    };

    const getNextActions = (status: AppointmentStatus): { label: string; action: string; style: string }[] => {
        switch (status) {
            case 'scheduled':
                return [
                    { label: 'Check In', action: 'check_in', style: 'actionButtonPrimary' },
                    { label: 'No Show', action: 'no_show', style: 'actionButtonDanger' },
                ];
            case 'checked_in':
                return [
                    { label: 'Start Session', action: 'start_session', style: 'actionButtonPrimary' },
                    { label: 'Waiting', action: 'start_waiting', style: 'actionButtonSecondary' },
                ];
            case 'waiting':
                return [
                    { label: 'Start Session', action: 'start_session', style: 'actionButtonPrimary' },
                ];
            case 'in_session':
                return [
                    { label: 'Complete', action: 'complete', style: 'actionButtonSuccess' },
                ];
            default:
                return [];
        }
    };

    const getCardBorderClass = (status: AppointmentStatus) => {
        const classMap: Record<AppointmentStatus, string> = {
            scheduled: styles.queueCardScheduled,
            checked_in: styles.queueCardCheckedIn,
            waiting: styles.queueCardWaiting,
            in_session: styles.queueCardInSession,
            completed: styles.queueCardCompleted,
            no_show: styles.queueCardNoShow,
            cancelled: styles.queueCardCancelled,
        };
        return classMap[status] || '';
    };

    return (
        <div className={styles.container}>
            {/* Header */}
            <div className={styles.header}>
                <div className={styles.headerLeft}>
                    <h1 className={styles.title}>Appointments</h1>
                    <p className={styles.subtitle}>Manage patient flow and scheduling</p>
                </div>
                <button
                    className={styles.createButton}
                    onClick={() => setShowModal(true)}
                >
                    <span className={styles.createIcon}>+</span>
                    New Appointment
                </button>
            </div>

            {/* Controls Bar */}
            <div className={styles.controlsBar}>
                <div className={styles.filterGroup}>
                    <input
                        type="date"
                        className={styles.dateInput}
                        value={filterDate}
                        onChange={(e) => setFilterDate(e.target.value)}
                    />
                    <select
                        className={styles.filterSelect}
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                    >
                        <option value="">All Statuses</option>
                        {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                            <option key={key} value={key}>{config.label}</option>
                        ))}
                    </select>
                </div>

                <div className={styles.viewToggle}>
                    <button
                        className={`${styles.viewButton} ${viewMode === 'queue' ? styles.viewButtonActive : ''}`}
                        onClick={() => setViewMode('queue')}
                    >
                        Queue
                    </button>
                    <button
                        className={`${styles.viewButton} ${viewMode === 'list' ? styles.viewButtonActive : ''}`}
                        onClick={() => setViewMode('list')}
                    >
                        List
                    </button>
                </div>
            </div>

            {/* Content */}
            {loading ? (
                <div className={styles.loadingContainer}>
                    <div className={styles.spinner}></div>
                    <p>Loading appointments...</p>
                </div>
            ) : error ? (
                <div className={styles.errorContainer}>
                    <p className={styles.errorText}>{error}</p>
                    <button className={styles.retryButton} onClick={loadData}>
                        Try Again
                    </button>
                </div>
            ) : appointments.length === 0 ? (
                <div className={styles.emptyContainer}>
                    <div className={styles.emptyIcon}>📅</div>
                    <h3 className={styles.emptyTitle}>No Appointments</h3>
                    <p className={styles.emptyText}>
                        {filterStatus || filterDate !== new Date().toISOString().split('T')[0]
                            ? 'No appointments match your filters.'
                            : 'No appointments scheduled for today.'}
                    </p>
                    <button
                        className={styles.createButton}
                        onClick={() => setShowModal(true)}
                    >
                        Schedule Appointment
                    </button>
                </div>
            ) : viewMode === 'queue' ? (
                /* Queue View (Kanban) */
                <div className={styles.queueContainer}>
                    {QUEUE_COLUMNS.map(status => (
                        <div key={status} className={styles.queueColumn}>
                            <div className={styles.queueColumnHeader}>
                                <div className={`${styles.queueColumnTitle} ${styles[STATUS_CONFIG[status].color]}`}>
                                    {STATUS_CONFIG[status].label}
                                    <span className={styles.queueCount}>
                                        {appointmentsByStatus[status].length}
                                    </span>
                                </div>
                            </div>

                            {appointmentsByStatus[status].map(appointment => (
                                <div
                                    key={appointment.id}
                                    className={`${styles.queueCard} ${getCardBorderClass(appointment.status)}`}
                                >
                                    <div className={styles.queueCardHeader}>
                                        <span className={styles.queueCardTime}>
                                            {formatTime(appointment.start_time)}
                                        </span>
                                        <span className={`${styles.queueCardSource} ${appointment.source === 'online' ? styles.sourceOnline : styles.sourceOffline
                                            }`}>
                                            {appointment.source_display}
                                        </span>
                                    </div>

                                    <div className={styles.queueCardPatient}>
                                        <div className={styles.patientAvatar}>
                                            {appointment.patient_details.first_name?.[0] || 'P'}
                                        </div>
                                        <div className={styles.patientInfo}>
                                            <div className={styles.patientName}>
                                                {appointment.patient_details.full_name}
                                            </div>
                                            {appointment.patient_details.phone && (
                                                <div className={styles.patientPhone}>
                                                    {appointment.patient_details.phone}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className={styles.queueCardDoctor}>
                                        <span className={styles.doctorIcon}>👨‍⚕️</span>
                                        Dr. {appointment.doctor_details.full_name}
                                    </div>

                                    {getNextActions(appointment.status).length > 0 && (
                                        <div className={styles.queueCardActions}>
                                            {getNextActions(appointment.status).map(({ label, action, style }) => (
                                                <button
                                                    key={action}
                                                    className={`${styles.actionButton} ${styles[style]}`}
                                                    onClick={() => handleStatusChange(appointment.id, action)}
                                                >
                                                    {label}
                                                </button>
                                            ))}
                                            {appointment.status !== 'completed' && appointment.status !== 'cancelled' && (
                                                <button
                                                    className={`${styles.actionButton} ${styles.actionButtonDanger}`}
                                                    onClick={() => handleStatusChange(appointment.id, 'cancel')}
                                                >
                                                    ✕
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}

                            {appointmentsByStatus[status].length === 0 && (
                                <div className={styles.noResults}>No appointments</div>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                /* List View */
                <div className={styles.listContainer}>
                    <div className={styles.listHeader}>
                        <div>Time</div>
                        <div>Patient</div>
                        <div>Doctor</div>
                        <div>Source</div>
                        <div>Status</div>
                        <div>Actions</div>
                    </div>
                    {appointments.map(appointment => (
                        <div key={appointment.id} className={styles.listRow}>
                            <div>
                                <div className={styles.listTime}>
                                    {formatTime(appointment.start_time)} - {formatTime(appointment.end_time)}
                                </div>
                                <div className={styles.listDate}>
                                    {formatDate(appointment.appointment_date)}
                                </div>
                            </div>

                            <div className={styles.listPerson}>
                                <div className={styles.listAvatar}>
                                    {appointment.patient_details.first_name?.[0] || 'P'}
                                </div>
                                <div className={styles.listPersonInfo}>
                                    <div className={styles.listPersonName}>
                                        {appointment.patient_details.full_name}
                                    </div>
                                    {appointment.patient_details.phone && (
                                        <div className={styles.listPersonPhone}>
                                            {appointment.patient_details.phone}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className={styles.listPerson}>
                                <div className={`${styles.listAvatar} ${styles.listDoctorAvatar}`}>
                                    {appointment.doctor_details.first_name?.[0] || 'D'}
                                </div>
                                <div className={styles.listPersonInfo}>
                                    <div className={styles.listPersonName}>
                                        Dr. {appointment.doctor_details.full_name}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <span className={`${styles.listSource} ${appointment.source === 'online' ? styles.sourceOnline : styles.sourceOffline
                                    }`}>
                                    {appointment.source_display}
                                </span>
                            </div>

                            <div>
                                <span className={`${styles.listStatus} ${styles[STATUS_CONFIG[appointment.status].bgColor]}`}>
                                    {STATUS_CONFIG[appointment.status].label}
                                </span>
                            </div>

                            <div className={styles.listActions}>
                                {getNextActions(appointment.status).slice(0, 1).map(({ label, action, style }) => (
                                    <button
                                        key={action}
                                        className={`${styles.listActionButton} ${styles[style]}`}
                                        onClick={() => handleStatusChange(appointment.id, action)}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Appointment Modal */}
            {showModal && (
                <div className={styles.modalOverlay} onClick={() => setShowModal(false)}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <h2 className={styles.modalTitle}>New Appointment</h2>
                            <button
                                className={styles.closeButton}
                                onClick={() => setShowModal(false)}
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleCreateAppointment} className={styles.form}>
                            {formError && (
                                <div className={styles.formError}>{formError}</div>
                            )}

                            {/* Patient Section */}
                            <div className={styles.formSection}>
                                <div className={styles.formSectionTitle}>
                                    👤 Patient Information
                                </div>

                                {selectedPatient ? (
                                    <div className={styles.selectedPatient}>
                                        <div className={styles.selectedPatientInfo}>
                                            <div className={styles.selectedPatientAvatar}>
                                                {selectedPatient.first_name?.[0] || 'P'}
                                            </div>
                                            <div className={styles.selectedPatientDetails}>
                                                <span className={styles.selectedPatientName}>
                                                    {selectedPatient.first_name} {selectedPatient.last_name}
                                                </span>
                                                <span className={styles.selectedPatientPhone}>
                                                    {selectedPatient.phone || 'No phone'}
                                                </span>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            className={styles.clearPatientButton}
                                            onClick={handleClearPatient}
                                        >
                                            ✕
                                        </button>
                                    </div>
                                ) : showNewPatientForm ? (
                                    <div className={styles.inlinePatientForm}>
                                        <div className={styles.inlineFormTitle}>
                                            ➕ Create New Patient
                                        </div>
                                        <div className={styles.formRow}>
                                            <div className={styles.formGroup}>
                                                <label className={styles.label}>First Name *</label>
                                                <input
                                                    type="text"
                                                    className={styles.input}
                                                    value={newPatientData.first_name}
                                                    onChange={(e) => setNewPatientData(prev => ({ ...prev, first_name: e.target.value }))}
                                                    placeholder="First name"
                                                />
                                            </div>
                                            <div className={styles.formGroup}>
                                                <label className={styles.label}>Last Name</label>
                                                <input
                                                    type="text"
                                                    className={styles.input}
                                                    value={newPatientData.last_name}
                                                    onChange={(e) => setNewPatientData(prev => ({ ...prev, last_name: e.target.value }))}
                                                    placeholder="Last name"
                                                />
                                            </div>
                                        </div>
                                        <div className={styles.formRow}>
                                            <div className={styles.formGroup}>
                                                <label className={styles.label}>Phone *</label>
                                                <input
                                                    type="tel"
                                                    className={styles.input}
                                                    value={newPatientData.phone}
                                                    onChange={(e) => setNewPatientData(prev => ({ ...prev, phone: e.target.value }))}
                                                    placeholder="Phone number"
                                                />
                                            </div>
                                            <div className={styles.formGroup}>
                                                <label className={styles.label}>Email</label>
                                                <input
                                                    type="email"
                                                    className={styles.input}
                                                    value={newPatientData.email}
                                                    onChange={(e) => setNewPatientData(prev => ({ ...prev, email: e.target.value }))}
                                                    placeholder="Email (optional)"
                                                />
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                                            <button
                                                type="button"
                                                className={styles.cancelFormButton}
                                                onClick={() => setShowNewPatientForm(false)}
                                                style={{ flex: 1 }}
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="button"
                                                className={styles.submitButton}
                                                onClick={handleCreateNewPatient}
                                                style={{ flex: 1 }}
                                            >
                                                Create Patient
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className={styles.patientSearchContainer}>
                                        <input
                                            type="text"
                                            className={styles.patientSearchInput}
                                            value={patientSearch}
                                            onChange={(e) => setPatientSearch(e.target.value)}
                                            placeholder="Search by name or phone..."
                                        />
                                        <span className={styles.searchIcon}>🔍</span>

                                        {(searchResults.length > 0 || (patientSearch.length >= 2 && !isSearching)) && (
                                            <div className={styles.searchResults}>
                                                {searchResults.map(patient => (
                                                    <div
                                                        key={patient.id}
                                                        className={styles.searchResultItem}
                                                        onClick={() => handleSelectPatient(patient)}
                                                    >
                                                        <div className={styles.searchResultAvatar}>
                                                            {patient.first_name?.[0] || 'P'}
                                                        </div>
                                                        <div className={styles.searchResultInfo}>
                                                            <div className={styles.searchResultName}>
                                                                {patient.first_name} {patient.last_name}
                                                            </div>
                                                            <div className={styles.searchResultPhone}>
                                                                {patient.phone || 'No phone'}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                                {searchResults.length === 0 && patientSearch.length >= 2 && !isSearching && (
                                                    <>
                                                        <div className={styles.noResults}>
                                                            No patients found
                                                        </div>
                                                        <div
                                                            className={styles.createPatientPrompt}
                                                            onClick={() => {
                                                                setNewPatientData(prev => ({ ...prev, phone: patientSearch }));
                                                                setShowNewPatientForm(true);
                                                                setPatientSearch('');
                                                            }}
                                                        >
                                                            ➕ Create new patient
                                                        </div>
                                                    </>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Appointment Details Section */}
                            <div className={styles.formSection}>
                                <div className={styles.formSectionTitle}>
                                    📅 Appointment Details
                                </div>

                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Doctor</label>
                                    <select
                                        className={styles.select}
                                        value={formData.doctor || ''}
                                        onChange={(e) =>
                                            setFormData({ ...formData, doctor: parseInt(e.target.value) })
                                        }
                                        required
                                    >
                                        <option value="">Select a doctor</option>
                                        {doctors.map((d) => (
                                            <option key={d.id} value={d.id}>
                                                Dr. {d.full_name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Date</label>
                                    <input
                                        type="date"
                                        className={styles.input}
                                        value={formData.appointment_date}
                                        onChange={(e) =>
                                            setFormData({ ...formData, appointment_date: e.target.value })
                                        }
                                        required
                                    />
                                </div>

                                <div className={styles.formRow}>
                                    <div className={styles.formGroup}>
                                        <label className={styles.label}>Start Time</label>
                                        <input
                                            type="time"
                                            className={styles.input}
                                            value={formData.start_time}
                                            onChange={(e) =>
                                                setFormData({ ...formData, start_time: e.target.value })
                                            }
                                            required
                                        />
                                    </div>
                                    <div className={styles.formGroup}>
                                        <label className={styles.label}>End Time</label>
                                        <input
                                            type="time"
                                            className={styles.input}
                                            value={formData.end_time}
                                            onChange={(e) =>
                                                setFormData({ ...formData, end_time: e.target.value })
                                            }
                                            required
                                        />
                                    </div>
                                </div>

                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Notes (Optional)</label>
                                    <textarea
                                        className={styles.textarea}
                                        value={formData.notes}
                                        onChange={(e) =>
                                            setFormData({ ...formData, notes: e.target.value })
                                        }
                                        placeholder="Add any additional notes..."
                                        rows={3}
                                    />
                                </div>
                            </div>

                            <div className={styles.formActions}>
                                <button
                                    type="button"
                                    className={styles.cancelFormButton}
                                    onClick={() => setShowModal(false)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className={styles.submitButton}
                                    disabled={submitting || !selectedPatient}
                                >
                                    {submitting ? 'Creating...' : 'Create Appointment'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
