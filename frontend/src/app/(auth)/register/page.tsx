'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import styles from '../auth.module.css';

export default function RegisterPage() {
    const router = useRouter();
    const { register } = useAuth();
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password1: '',
        password2: '',
        first_name: '',
        last_name: '',
        role: 'patient' as 'patient' | 'doctor' | 'staff',
        phone: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');

        if (formData.password1 !== formData.password2) {
            setError('Passwords do not match');
            return;
        }

        if (formData.password1.length < 8) {
            setError('Password must be at least 8 characters long');
            return;
        }

        setLoading(true);

        try {
            await register(formData);
            router.push('/dashboard');
        } catch (err: any) {
            console.error('Registration error:', err);
            const errorData = err.response?.data;
            let errorMessage = 'Registration failed. Please try again.';

            if (errorData) {
                if (errorData.username) {
                    errorMessage = `Username: ${errorData.username[0]}`;
                } else if (errorData.email) {
                    errorMessage = `Email: ${errorData.email[0]}`;
                } else if (errorData.password1) {
                    errorMessage = `Password: ${errorData.password1[0]}`;
                } else if (errorData.non_field_errors) {
                    errorMessage = errorData.non_field_errors[0];
                }
            }

            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.authContainer}>
            <div className={styles.authCard}>
                <div className={styles.authHeader}>
                    <h1 className={styles.authTitle}>Create Account</h1>
                    <p className={styles.authSubtitle}>Join our clinic management system</p>
                </div>

                {error && (
                    <div className={styles.errorMessage}>{error}</div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className={styles.formRow}>
                        <div className={styles.formGroup}>
                            <label htmlFor="first_name" className={styles.formLabel}>
                                First Name
                            </label>
                            <input
                                type="text"
                                id="first_name"
                                name="first_name"
                                value={formData.first_name}
                                onChange={handleChange}
                                className={styles.formInput}
                                placeholder="John"
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label htmlFor="last_name" className={styles.formLabel}>
                                Last Name
                            </label>
                            <input
                                type="text"
                                id="last_name"
                                name="last_name"
                                value={formData.last_name}
                                onChange={handleChange}
                                className={styles.formInput}
                                placeholder="Doe"
                            />
                        </div>
                    </div>

                    <div className={styles.formGroup}>
                        <label htmlFor="username" className={styles.formLabel}>
                            Username *
                        </label>
                        <input
                            type="text"
                            id="username"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            className={styles.formInput}
                            placeholder="johndoe"
                            required
                            autoComplete="username"
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label htmlFor="email" className={styles.formLabel}>
                            Email *
                        </label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className={styles.formInput}
                            placeholder="john@example.com"
                            required
                            autoComplete="email"
                        />
                    </div>

                    <div className={styles.formRow}>
                        <div className={styles.formGroup}>
                            <label htmlFor="role" className={styles.formLabel}>
                                Role
                            </label>
                            <select
                                id="role"
                                name="role"
                                value={formData.role}
                                onChange={handleChange}
                                className={styles.formSelect}
                            >
                                <option value="patient">Patient</option>
                                <option value="doctor">Doctor</option>
                                <option value="staff">Staff</option>
                            </select>
                        </div>

                        <div className={styles.formGroup}>
                            <label htmlFor="phone" className={styles.formLabel}>
                                Phone
                            </label>
                            <input
                                type="tel"
                                id="phone"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                className={styles.formInput}
                                placeholder="+1234567890"
                            />
                        </div>
                    </div>

                    <div className={styles.formGroup}>
                        <label htmlFor="password1" className={styles.formLabel}>
                            Password *
                        </label>
                        <input
                            type="password"
                            id="password1"
                            name="password1"
                            value={formData.password1}
                            onChange={handleChange}
                            className={styles.formInput}
                            placeholder="Min. 8 characters"
                            required
                            autoComplete="new-password"
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label htmlFor="password2" className={styles.formLabel}>
                            Confirm Password *
                        </label>
                        <input
                            type="password"
                            id="password2"
                            name="password2"
                            value={formData.password2}
                            onChange={handleChange}
                            className={styles.formInput}
                            placeholder="Re-enter password"
                            required
                            autoComplete="new-password"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className={styles.submitButton}
                    >
                        {loading ? 'Creating account...' : 'Create Account'}
                    </button>
                </form>

                <div className={styles.authFooter}>
                    Already have an account?{' '}
                    <Link href="/login" className={styles.authLink}>
                        Sign in
                    </Link>
                </div>
            </div>
        </div>
    );
}
