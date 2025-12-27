'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

export default function RouteGuard({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const { user, loading } = useAuth();

    useEffect(() => {
        if (!loading) {
            // If user is not authenticated and trying to access dashboard
            if (!user && pathname.startsWith('/dashboard')) {
                router.push('/login');
            }
            // If user is authenticated and trying to access auth pages
            else if (user && (pathname === '/login' || pathname === '/register')) {
                router.push('/dashboard');
            }
        }
    }, [user, loading, pathname, router]);

    // Show loading state while checking authentication
    if (loading) {
        return (
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '100vh',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            }}>
                <div style={{
                    color: 'white',
                    fontSize: '1.5rem',
                    fontWeight: '600',
                }}>
                    Loading...
                </div>
            </div>
        );
    }

    return <>{children}</>;
}
