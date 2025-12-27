'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { patientsAPI, User } from '@/lib/api';
import styles from './patients.module.css';

interface PatientFormData {
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    phone: string;
    password: string;
}

export default function PatientsPage() {
    const [patients, setPatients] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState<PatientFormData>({
        username: '',
        email: '',
        first_name: '',
        last_name: '',
        phone: '',
        password: '',
    });
    const [formError, setFormError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    // Debounce search input
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchQuery);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    const fetchPatients = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await patientsAPI.list(
                debouncedSearch ? { search: debouncedSearch } : undefined
            );
            setPatients(data);
        } catch (err) {
            console.error('Failed to fetch patients:', err);
            setError('Failed to load patients. Please try again.');
        } finally {
            setLoading(false);
        }
    }, [debouncedSearch]);

    useEffect(() => {
        fetchPatients();
    }, [fetchPatients]);

    const handleCreatePatient = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormError(null);
        setSubmitting(true);

        try {
            await patientsAPI.create({
                ...formData,
                role: 'patient',
            });
            setShowModal(false);
            setFormData({
                username: '',
                email: '',
                first_name: '',
                last_name: '',
                phone: '',
                password: '',
            });
            await fetchPatients();
        } catch (err: any) {
            console.error('Failed to create patient:', err);
            const errorMessage = err.response?.data?.detail
                || err.response?.data?.username?.[0]
                || err.response?.data?.email?.[0]
                || 'Failed to create patient.';
            setFormError(errorMessage);
        } finally {
            setSubmitting(false);
        }
    };

    const getInitials = (patient: User): string => {
        if (patient.first_name && patient.last_name) {
            return `${patient.first_name[0]}${patient.last_name[0]}`.toUpperCase();
        }
        return patient.username[0].toUpperCase();
    };

    const getFullName = (patient: User): string => {
        if (patient.first_name && patient.last_name) {
            return `${patient.first_name} ${patient.last_name}`;
        }
        return patient.username;
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.title}>Patients</h1>
                <div className={styles.searchContainer}>
                    <input
                        type="text"
                        className={styles.searchInput}
                        placeholder="Search by name, email, or phone..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <button
                        className={styles.addButton}
                        onClick={() => setShowModal(true)}
                    >
                        + Add Patient
                    </button>
                </div>
            </div>

            {error && (
                <div className={styles.errorContainer}>
                    <span className={styles.errorIcon}>⚠️</span>
                    <span className={styles.errorMessage}>{error}</span>
                </div>
            )}

            {loading ? (
                <div className={styles.loadingContainer}>
                    <div className={styles.spinner}></div>
                    <p className={styles.loadingText}>Loading patients...</p>
                </div>
            ) : patients.length === 0 ? (
                <div className={styles.emptyState}>
                    <span className={styles.emptyIcon}>👥</span>
                    <h3 className={styles.emptyTitle}>No patients found</h3>
                    <p className={styles.emptyDescription}>
                        {searchQuery
                            ? 'No patients match your search criteria.'
                            : 'There are no patients registered yet.'}
                    </p>
                    {!searchQuery && (
                        <button
                            className={styles.addButton}
                            onClick={() => setShowModal(true)}
                        >
                            + Add Your First Patient
                        </button>
                    )}
                </div>
            ) : (
                <div className={styles.tableContainer}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Patient</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Role</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {patients.map((patient) => (
                                <tr key={patient.id}>
                                    <td>
                                        <div className={styles.patientInfo}>
                                            <div className={styles.avatar}>
                                                {getInitials(patient)}
                                            </div>
                                            <div>
                                                <div className={styles.patientName}>
                                                    {getFullName(patient)}
                                                </div>
                                                <div className={styles.patientUsername}>
                                                    @{patient.username}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>{patient.email || '-'}</td>
                                    <td>{patient.phone || '-'}</td>
                                    <td>
                                        <span className={`${styles.badge} ${styles.badgePatient}`}>
                                            {patient.role}
                                        </span>
                                    </td>
                                    <td>
                                        <Link
                                            href={`/patients/${patient.id}`}
                                            className={`${styles.actionButton} ${styles.viewButton}`}
                                        >
                                            View Details
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Create Patient Modal */}
            {showModal && (
                <div className={styles.modalOverlay} onClick={() => setShowModal(false)}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <h2 className={styles.modalTitle}>Add New Patient</h2>
                            <button
                                className={styles.closeButton}
                                onClick={() => setShowModal(false)}
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleCreatePatient} className={styles.form}>
                            {formError && (
                                <div className={styles.formError}>{formError}</div>
                            )}

                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>First Name</label>
                                    <input
                                        type="text"
                                        className={styles.input}
                                        value={formData.first_name}
                                        onChange={(e) =>
                                            setFormData({ ...formData, first_name: e.target.value })
                                        }
                                        required
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Last Name</label>
                                    <input
                                        type="text"
                                        className={styles.input}
                                        value={formData.last_name}
                                        onChange={(e) =>
                                            setFormData({ ...formData, last_name: e.target.value })
                                        }
                                        required
                                    />
                                </div>
                            </div>

                            <div className={styles.formGroup}>
                                <label className={styles.label}>Username</label>
                                <input
                                    type="text"
                                    className={styles.input}
                                    value={formData.username}
                                    onChange={(e) =>
                                        setFormData({ ...formData, username: e.target.value })
                                    }
                                    required
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label className={styles.label}>Email</label>
                                <input
                                    type="email"
                                    className={styles.input}
                                    value={formData.email}
                                    onChange={(e) =>
                                        setFormData({ ...formData, email: e.target.value })
                                    }
                                    required
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label className={styles.label}>Phone</label>
                                <input
                                    type="tel"
                                    className={styles.input}
                                    value={formData.phone}
                                    onChange={(e) =>
                                        setFormData({ ...formData, phone: e.target.value })
                                    }
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label className={styles.label}>Password</label>
                                <input
                                    type="password"
                                    className={styles.input}
                                    value={formData.password}
                                    onChange={(e) =>
                                        setFormData({ ...formData, password: e.target.value })
                                    }
                                    required
                                    minLength={8}
                                />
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
                                    disabled={submitting}
                                >
                                    {submitting ? 'Creating...' : 'Create Patient'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
