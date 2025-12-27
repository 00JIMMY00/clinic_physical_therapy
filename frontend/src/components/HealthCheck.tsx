'use client';

import { useEffect, useState } from 'react';
import styles from './HealthCheck.module.css';

interface HealthCheckResponse {
    status: string;
    message: string;
}

export default function HealthCheck() {
    const [health, setHealth] = useState<HealthCheckResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchHealth = async () => {
            try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
                const response = await fetch(`${apiUrl}/health/`);

                if (!response.ok) {
                    throw new Error('Failed to fetch health status');
                }

                const data: HealthCheckResponse = await response.json();
                setHealth(data);
                setError(null);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Unknown error');
            } finally {
                setLoading(false);
            }
        };

        fetchHealth();
    }, []);

    if (loading) {
        return <div className={styles.status}>Checking backend connection...</div>;
    }

    if (error) {
        return (
            <div className={styles.error}>
                <strong>Error:</strong> {error}
            </div>
        );
    }

    return (
        <div className={styles.success}>
            <div className={styles.badge}>✓ Connected</div>
            <p>{health?.message}</p>
        </div>
    );
}
