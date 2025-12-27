'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import styles from '../app/(dashboard)/dashboard.module.css';

interface HeaderProps {
    onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
    const pathname = usePathname();

    const getPageTitle = () => {
        const path = pathname.split('/').pop() || 'dashboard';
        return path.charAt(0).toUpperCase() + path.slice(1);
    };

    return (
        <header className={styles.header}>
            <div className={styles.headerLeft}>
                <button className={styles.menuButton} onClick={onMenuClick}>
                    ☰
                </button>
                <h2 className={styles.pageTitle}>{getPageTitle()}</h2>
            </div>

            <div className={styles.headerRight}>
                <button className={styles.iconButton} title="Notifications">
                    🔔
                </button>
                <button className={styles.iconButton} title="Search">
                    🔍
                </button>
            </div>
        </header>
    );
}
