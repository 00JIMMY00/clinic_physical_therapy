'use client';

import { useAuth } from '@/contexts/AuthContext';
import styles from '../dashboard.module.css';

export default function DashboardPage() {
    const { user } = useAuth();

    return (
        <div>
            <div className={styles.welcomeCard}>
                <h1 className={styles.welcomeTitle}>
                    Welcome back, {user?.first_name || user?.username}!
                </h1>
                <p className={styles.welcomeSubtitle}>
                    Here&apos;s an overview of your clinic management dashboard
                </p>
            </div>

            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <div className={styles.statLabel}>Total Patients</div>
                    <div className={styles.statValue}>0</div>
                </div>

                <div className={styles.statCard}>
                    <div className={styles.statLabel}>Today&apos;s Appointments</div>
                    <div className={styles.statValue}>0</div>
                </div>

                <div className={styles.statCard}>
                    <div className={styles.statLabel}>Pending Tasks</div>
                    <div className={styles.statValue}>0</div>
                </div>
            </div>

            <h3 style={{ marginBottom: '1rem', fontSize: '1.25rem', fontWeight: '600' }}>
                Quick Actions
            </h3>
            <div className={styles.quickActions}>
                <button className={styles.actionButton}>
                    📅 Schedule Appointment
                </button>
                <button className={styles.actionButton}>
                    👤 Add New Patient
                </button>
                <button className={styles.actionButton}>
                    📋 View Records
                </button>
                <button className={styles.actionButton}>
                    📊 Generate Report
                </button>
            </div>
        </div>
    );
}
