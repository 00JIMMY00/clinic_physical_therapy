'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import styles from '../app/(dashboard)/dashboard.module.css';

interface SidebarProps {
    isOpen?: boolean;
    onClose?: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
    const pathname = usePathname();
    const { user, logout } = useAuth();

    const navItems = [
        { href: '/dashboard', label: 'Dashboard', icon: '📊' },
        { href: '/appointments', label: 'Appointments', icon: '📅' },
        { href: '/patients', label: 'Patients', icon: '👥' },
        { href: '/settings', label: 'Settings', icon: '⚙️' },
    ];

    const handleLogout = async () => {
        await logout();
        window.location.href = '/login';
    };

    return (
        <aside className={`${styles.sidebar} ${isOpen ? styles.open : ''}`}>
            <div className={styles.sidebarHeader}>
                <h1 className={styles.sidebarTitle}>Clinic System</h1>
            </div>

            <nav className={styles.sidebarNav}>
                {navItems.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={`${styles.navItem} ${pathname === item.href ? styles.active : ''}`}
                        onClick={onClose}
                    >
                        <span className={styles.navIcon}>{item.icon}</span>
                        {item.label}
                    </Link>
                ))}
            </nav>

            <div className={styles.sidebarFooter}>
                {user && (
                    <>
                        <div className={styles.userProfile}>
                            <div className={styles.userAvatar}>
                                {user.first_name?.[0] || user.username[0].toUpperCase()}
                            </div>
                            <div className={styles.userInfo}>
                                <div className={styles.userName}>
                                    {user.first_name && user.last_name
                                        ? `${user.first_name} ${user.last_name}`
                                        : user.username}
                                </div>
                                <div className={styles.userRole}>{user.role}</div>
                            </div>
                        </div>
                        <button onClick={handleLogout} className={styles.logoutButton}>
                            Logout
                        </button>
                    </>
                )}
            </div>
        </aside>
    );
}
