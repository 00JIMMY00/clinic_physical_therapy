'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
    patientsAPI,
    PatientSummary,
    TimelineItem,
    ClinicalNoteCreate,
    User,
    PatientMedia,
} from '@/lib/api';
import styles from './patientDetail.module.css';

type FilterType = 'all' | 'visit' | 'note' | 'media' | 'admin' | 'treatment_plan';

interface ExpandedCards {
    [key: string]: boolean;
}

export default function PatientDetailPage() {
    const params = useParams();
    const patientId = Number(params.id);

    const [patient, setPatient] = useState<User | null>(null);
    const [summary, setSummary] = useState<PatientSummary | null>(null);
    const [timeline, setTimeline] = useState<TimelineItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeFilter, setActiveFilter] = useState<FilterType>('all');
    const [expandedCards, setExpandedCards] = useState<ExpandedCards>({});

    // Modal states
    const [showNoteModal, setShowNoteModal] = useState(false);
    const [noteForm, setNoteForm] = useState<ClinicalNoteCreate>({
        subjective: '',
        objective: '',
        assessment: '',
        plan: '',
        diagnosis: '',
        pain_scale: undefined,
    });
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);

    // Media upload states
    const [showMediaModal, setShowMediaModal] = useState(false);
    const [mediaFile, setMediaFile] = useState<File | null>(null);
    const [mediaForm, setMediaForm] = useState({
        media_type: 'other',
        title: '',
    });

    // Webcam states
    const [mediaMode, setMediaMode] = useState<'upload' | 'webcam'>('upload');
    const [webcamStream, setWebcamStream] = useState<MediaStream | null>(null);
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [webcamError, setWebcamError] = useState<string | null>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    // Media gallery states
    const [mediaList, setMediaList] = useState<PatientMedia[]>([]);
    const [showMediaDropdown, setShowMediaDropdown] = useState(false);
    const [selectedMedia, setSelectedMedia] = useState<PatientMedia | null>(null);
    const [showMediaViewer, setShowMediaViewer] = useState(false);

    const fetchPatientData = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const [patientData, summaryData, timelineData, mediaData] = await Promise.all([
                patientsAPI.get(patientId),
                patientsAPI.getSummary(patientId),
                patientsAPI.getTimeline(patientId, {
                    limit: 50,
                    types: activeFilter === 'all' ? undefined : [activeFilter],
                }),
                patientsAPI.getMedia(patientId),
            ]);

            setPatient(patientData);
            setSummary(summaryData);
            setTimeline(timelineData.items);
            setMediaList(mediaData);
        } catch (err) {
            console.error('Failed to fetch patient:', err);
            setError('Failed to load patient details. Patient may not exist.');
        } finally {
            setLoading(false);
        }
    }, [patientId, activeFilter]);

    useEffect(() => {
        if (patientId) {
            fetchPatientData();
        }
    }, [patientId, fetchPatientData]);

    const getInitials = (name: string): string => {
        const parts = name.split(' ');
        if (parts.length >= 2) {
            return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
        }
        return name[0]?.toUpperCase() || '?';
    };

    const formatDate = (dateStr: string): string => {
        return new Date(dateStr).toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const formatTime = (timeStr: string): string => {
        const [hours, minutes] = timeStr.split(':');
        const hour = parseInt(hours, 10);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const hour12 = hour % 12 || 12;
        return `${hour12}:${minutes} ${ampm}`;
    };

    const formatTimestamp = (timestamp: string): string => {
        const date = new Date(timestamp);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
        });
    };

    const toggleCard = (id: string) => {
        setExpandedCards((prev) => ({
            ...prev,
            [id]: !prev[id],
        }));
    };

    const getCardIcon = (type: string): string => {
        switch (type) {
            case 'visit':
                return '📅';
            case 'note':
                return '📝';
            case 'media':
                return '📁';
            case 'admin':
                return '📋';
            case 'treatment_plan':
                return '🎯';
            default:
                return '📄';
        }
    };

    const getCardTitle = (item: TimelineItem): string => {
        switch (item.type) {
            case 'visit':
                return `Visit - ${item.data.status_display || item.data.status}`;
            case 'note':
                return 'Clinical Note';
            case 'media':
                return item.data.media_type_display as string || 'Media';
            case 'admin':
                return item.data.event_type_display as string || 'Administrative Event';
            case 'treatment_plan':
                return item.data.title as string || 'Treatment Plan';
            default:
                return 'Timeline Entry';
        }
    };

    const getStatusClass = (status: string): string => {
        switch (status) {
            case 'scheduled':
                return styles.statusScheduled;
            case 'completed':
                return styles.statusCompleted;
            case 'cancelled':
            case 'no_show':
                return styles.statusCancelled;
            case 'in_session':
            case 'waiting':
            case 'checked_in':
                return styles.statusInSession;
            case 'active':
                return styles.statusActive;
            default:
                return '';
        }
    };

    const handleCreateNote = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormError(null);
        setSubmitting(true);

        try {
            await patientsAPI.createNote(patientId, noteForm);
            setShowNoteModal(false);
            setNoteForm({
                subjective: '',
                objective: '',
                assessment: '',
                plan: '',
                diagnosis: '',
                pain_scale: undefined,
            });
            // Refresh timeline
            fetchPatientData();
        } catch (err: unknown) {
            console.error('Failed to create note:', err);
            const errorMessage =
                (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
                'Failed to create clinical note.';
            setFormError(errorMessage);
        } finally {
            setSubmitting(false);
        }
    };

    const handleUploadMedia = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!mediaFile) {
            setFormError('Please select a file to upload.');
            return;
        }
        setFormError(null);
        setSubmitting(true);

        try {
            await patientsAPI.uploadMedia(patientId, mediaFile, {
                media_type: mediaForm.media_type,
                title: mediaForm.title || undefined,
            });
            setShowMediaModal(false);
            setMediaFile(null);
            setMediaForm({ media_type: 'other', title: '' });
            // Refresh timeline
            fetchPatientData();
        } catch (err: unknown) {
            console.error('Failed to upload media:', err);
            const errorMessage =
                (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
                'Failed to upload media.';
            setFormError(errorMessage);
        } finally {
            setSubmitting(false);
        }
    };

    // Webcam functions
    const startCamera = async () => {
        setWebcamError(null);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } } 
            });
            setWebcamStream(stream);
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
        } catch (err) {
            console.error('Failed to access camera:', err);
            setWebcamError('Unable to access camera. Please ensure camera permissions are granted.');
        }
    };

    const stopCamera = useCallback(() => {
        if (webcamStream) {
            webcamStream.getTracks().forEach(track => track.stop());
            setWebcamStream(null);
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
    }, [webcamStream]);

    const capturePhoto = () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                // Mirror the image to match the video preview
                ctx.translate(canvas.width, 0);
                ctx.scale(-1, 1);
                ctx.drawImage(video, 0, 0);
                const imageDataUrl = canvas.toDataURL('image/jpeg', 0.9);
                setCapturedImage(imageDataUrl);
                stopCamera();
            }
        }
    };

    const retakePhoto = () => {
        setCapturedImage(null);
        startCamera();
    };

    const handleWebcamUpload = async () => {
        if (!capturedImage) return;
        setFormError(null);
        setSubmitting(true);

        try {
            // Convert data URL to Blob/File
            const response = await fetch(capturedImage);
            const blob = await response.blob();
            const file = new File([blob], `webcam-capture-${Date.now()}.jpg`, { type: 'image/jpeg' });

            await patientsAPI.uploadMedia(patientId, file, {
                media_type: mediaForm.media_type,
                title: mediaForm.title || 'Webcam Capture',
            });
            closeMediaModal();
            fetchPatientData();
        } catch (err: unknown) {
            console.error('Failed to upload webcam photo:', err);
            const errorMessage =
                (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
                'Failed to upload webcam photo.';
            setFormError(errorMessage);
        } finally {
            setSubmitting(false);
        }
    };

    const closeMediaModal = useCallback(() => {
        stopCamera();
        setShowMediaModal(false);
        setMediaFile(null);
        setMediaForm({ media_type: 'other', title: '' });
        setMediaMode('upload');
        setCapturedImage(null);
        setWebcamError(null);
        setFormError(null);
    }, [stopCamera]);

    // Cleanup webcam on unmount or when modal closes
    useEffect(() => {
        return () => {
            if (webcamStream) {
                webcamStream.getTracks().forEach(track => track.stop());
            }
        };
    }, [webcamStream]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as HTMLElement;
            if (showMediaDropdown && !target.closest(`.${styles.mediaDropdownContainer}`)) {
                setShowMediaDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showMediaDropdown]);

    if (loading) {
        return (
            <div className={styles.container}>
                <Link href="/patients" className={styles.backButton}>
                    <span className={styles.backIcon}>←</span>
                    Back to Patients
                </Link>
                <div className={styles.loadingContainer}>
                    <div className={styles.spinner}></div>
                    <p className={styles.loadingText}>Loading patient profile...</p>
                </div>
            </div>
        );
    }

    if (error || !patient || !summary) {
        return (
            <div className={styles.container}>
                <Link href="/patients" className={styles.backButton}>
                    <span className={styles.backIcon}>←</span>
                    Back to Patients
                </Link>
                <div className={styles.errorContainer}>
                    <div className={styles.errorIcon}>❌</div>
                    <h3 className={styles.errorTitle}>Patient Not Found</h3>
                    <p className={styles.errorMessage}>
                        {error || 'The patient you are looking for does not exist.'}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <Link href="/patients" className={styles.backButton}>
                <span className={styles.backIcon}>←</span>
                Back to Patients
            </Link>

            <div className={styles.profileLayout}>
                {/* Summary Panel */}
                <aside className={styles.summaryPanel}>
                    <div className={styles.patientHeader}>
                        <div className={styles.avatarLarge}>
                            {getInitials(summary.patient.full_name)}
                        </div>
                        <div className={styles.patientInfo}>
                            <h1 className={styles.patientName}>{summary.patient.full_name}</h1>
                            <div className={styles.patientMeta}>
                                {summary.patient.gender && (
                                    <span>{summary.patient.gender}</span>
                                )}
                                {summary.patient.date_of_birth && (
                                    <span>• {summary.patient.date_of_birth}</span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Alerts */}
                    {summary.alerts.length > 0 && (
                        <div className={styles.alertsSection}>
                            {summary.alerts.map((alert) => (
                                <div
                                    key={alert.id}
                                    className={`${styles.alertCard} ${styles[alert.type]}`}
                                >
                                    <span className={styles.alertIcon}>
                                        {alert.type === 'error' ? '🚨' : alert.type === 'warning' ? '⚠️' : 'ℹ️'}
                                    </span>
                                    <span className={styles.alertMessage}>{alert.message}</span>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Current Diagnosis */}
                    {summary.patient.current_diagnosis && (
                        <div className={styles.summarySection}>
                            <div className={styles.sectionLabel}>Current Diagnosis</div>
                            <p className={styles.diagnosisText}>
                                {summary.patient.current_diagnosis}
                            </p>
                        </div>
                    )}

                    {/* Active Treatment Plan */}
                    {summary.active_treatment_plan && (
                        <div className={styles.summarySection}>
                            <div className={styles.sectionLabel}>Active Treatment Plan</div>
                            <h4 className={styles.planTitle}>
                                {summary.active_treatment_plan.title}
                            </h4>
                            {summary.active_treatment_plan.goals && (
                                <p className={styles.planGoals}>
                                    Goals: {summary.active_treatment_plan.goals}
                                </p>
                            )}
                        </div>
                    )}

                    {/* Visit Info */}
                    <div className={styles.summarySection}>
                        <div className={styles.sectionLabel}>Visit Information</div>
                        <div className={styles.visitInfoGrid}>
                            <div className={styles.visitCard}>
                                <div className={styles.visitLabel}>Last Visit</div>
                                {summary.last_visit ? (
                                    <>
                                        <div className={styles.visitDate}>
                                            {formatDate(summary.last_visit.date)}
                                        </div>
                                        <div className={styles.visitDoctor}>
                                            Dr. {summary.last_visit.doctor_name}
                                        </div>
                                    </>
                                ) : (
                                    <div className={styles.visitDate}>No visits yet</div>
                                )}
                            </div>
                            <div className={styles.visitCard}>
                                <div className={styles.visitLabel}>Next Appointment</div>
                                {summary.next_appointment ? (
                                    <>
                                        <div className={styles.visitDate}>
                                            {formatDate(summary.next_appointment.date)}
                                        </div>
                                        <div className={styles.visitDoctor}>
                                            {formatTime(summary.next_appointment.time)}
                                        </div>
                                    </>
                                ) : (
                                    <div className={styles.visitDate}>Not scheduled</div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Contact Info */}
                    <div className={styles.summarySection}>
                        <div className={styles.sectionLabel}>Contact</div>
                        <div className={styles.infoGrid}>
                            <div className={styles.infoItem}>
                                <div className={styles.infoLabel}>Phone</div>
                                <div className={styles.infoValue}>
                                    {summary.patient.phone || 'Not provided'}
                                </div>
                            </div>
                            <div className={styles.infoItem}>
                                <div className={styles.infoLabel}>Email</div>
                                <div className={styles.infoValue}>
                                    {summary.patient.email || 'Not provided'}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Assigned Doctors */}
                    {summary.assigned_doctors.length > 0 && (
                        <div className={styles.summarySection}>
                            <div className={styles.sectionLabel}>Assigned Doctors</div>
                            {summary.assigned_doctors.map((doc) => (
                                <div key={doc.id} className={styles.infoValue}>
                                    Dr. {doc.name}
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Quick Actions */}
                    <div className={styles.quickActions}>
                        <button
                            className={`${styles.actionButton} ${styles.primary}`}
                            onClick={() => setShowNoteModal(true)}
                        >
                            📝 Add Clinical Note
                        </button>
                        <button
                            className={`${styles.actionButton} ${styles.secondary}`}
                            onClick={() => setShowMediaModal(true)}
                        >
                            📁 Upload Media
                        </button>
                        <div className={styles.mediaDropdownContainer}>
                            <button
                                className={`${styles.actionButton} ${styles.secondary}`}
                                onClick={() => setShowMediaDropdown(!showMediaDropdown)}
                            >
                                🖼️ View Media ({mediaList.length})
                            </button>
                            {showMediaDropdown && mediaList.length > 0 && (
                                <div className={styles.mediaDropdown}>
                                    {mediaList.map((media) => (
                                        <div
                                            key={media.id}
                                            className={styles.mediaDropdownItem}
                                            onClick={() => {
                                                setSelectedMedia(media);
                                                setShowMediaViewer(true);
                                                setShowMediaDropdown(false);
                                            }}
                                        >
                                            {media.file_url && (media.media_type === 'progress_photo' || media.media_type === 'xray' || media.media_type === 'mri' || media.media_type === 'ct_scan') ? (
                                                <img
                                                    src={media.file_url}
                                                    alt={media.title || 'Media'}
                                                    className={styles.mediaThumbnailSmall}
                                                />
                                            ) : (
                                                <div className={styles.mediaIconPlaceholder}>
                                                    {media.media_type === 'xray' || media.media_type === 'mri' ? '🩻' : media.media_type === 'progress_photo' ? '📷' : '📄'}
                                                </div>
                                            )}
                                            <div className={styles.mediaDropdownInfo}>
                                                <div className={styles.mediaDropdownTitle}>
                                                    {media.title || 'Untitled'}
                                                </div>
                                                <div className={styles.mediaDropdownMeta}>
                                                    {media.media_type_display} • {new Date(media.created_at).toLocaleDateString()}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </aside>

                {/* Timeline Section */}
                <section className={styles.timelineSection}>
                    <div className={styles.timelineHeader}>
                        <h2 className={styles.timelineTitle}>Patient Timeline</h2>
                        <div className={styles.filterTabs}>
                            {(['all', 'visit', 'note', 'media', 'treatment_plan'] as FilterType[]).map(
                                (filter) => (
                                    <button
                                        key={filter}
                                        className={`${styles.filterTab} ${activeFilter === filter ? styles.active : ''
                                            }`}
                                        onClick={() => setActiveFilter(filter)}
                                    >
                                        {filter === 'all'
                                            ? 'All'
                                            : filter === 'visit'
                                                ? 'Visits'
                                                : filter === 'note'
                                                    ? 'Notes'
                                                    : filter === 'media'
                                                        ? 'Media'
                                                        : 'Plans'}
                                    </button>
                                )
                            )}
                        </div>
                    </div>

                    {timeline.length === 0 ? (
                        <div className={styles.emptyTimeline}>
                            <div className={styles.emptyIcon}>📋</div>
                            <h3 className={styles.emptyTitle}>No timeline entries yet</h3>
                            <p className={styles.emptyDescription}>
                                Clinical notes, visits, and media will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className={styles.timelineList}>
                            {timeline.map((item) => (
                                <div key={item.id} className={styles.timelineCard}>
                                    <div
                                        className={styles.cardHeader}
                                        onClick={() => toggleCard(item.id)}
                                    >
                                        <div className={styles.cardLeft}>
                                            <div
                                                className={`${styles.cardIcon} ${styles[item.type]
                                                    }`}
                                            >
                                                {getCardIcon(item.type)}
                                            </div>
                                            <div className={styles.cardInfo}>
                                                <h4 className={styles.cardTitle}>
                                                    {getCardTitle(item)}
                                                </h4>
                                                <span className={styles.cardMeta}>
                                                    {formatTimestamp(item.timestamp)} • {item.author_name}
                                                </span>
                                            </div>
                                        </div>
                                        <div className={styles.cardRight}>
                                            {Boolean(item.data.status) && (
                                                <span
                                                    className={`${styles.statusBadge} ${getStatusClass(
                                                        String(item.data.status)
                                                    )}`}
                                                >
                                                    {String(item.data.status_display || item.data.status)}
                                                </span>
                                            )}
                                            <span
                                                className={`${styles.expandIcon} ${expandedCards[item.id] ? styles.expanded : ''
                                                    }`}
                                            >
                                                ▼
                                            </span>
                                        </div>
                                    </div>

                                    {expandedCards[item.id] && (
                                        <div className={styles.cardContent}>
                                            {item.type === 'note' && (
                                                <>
                                                    <div className={styles.soapSection}>
                                                        {Boolean(item.data.subjective) && (
                                                            <div className={styles.soapItem}>
                                                                <div className={styles.soapLabel}>
                                                                    Subjective
                                                                </div>
                                                                <p className={styles.soapText}>
                                                                    {String(item.data.subjective)}
                                                                </p>
                                                            </div>
                                                        )}
                                                        {Boolean(item.data.objective) && (
                                                            <div className={styles.soapItem}>
                                                                <div className={styles.soapLabel}>
                                                                    Objective
                                                                </div>
                                                                <p className={styles.soapText}>
                                                                    {String(item.data.objective)}
                                                                </p>
                                                            </div>
                                                        )}
                                                        {Boolean(item.data.assessment) && (
                                                            <div className={styles.soapItem}>
                                                                <div className={styles.soapLabel}>
                                                                    Assessment
                                                                </div>
                                                                <p className={styles.soapText}>
                                                                    {String(item.data.assessment)}
                                                                </p>
                                                            </div>
                                                        )}
                                                        {Boolean(item.data.plan) && (
                                                            <div className={styles.soapItem}>
                                                                <div className={styles.soapLabel}>Plan</div>
                                                                <p className={styles.soapText}>
                                                                    {String(item.data.plan)}
                                                                </p>
                                                            </div>
                                                        )}
                                                    </div>
                                                    {item.data.pain_scale !== null &&
                                                        item.data.pain_scale !== undefined && (
                                                            <div className={styles.metricsGrid}>
                                                                <div className={styles.metricItem}>
                                                                    <div className={styles.metricValue}>
                                                                        {String(item.data.pain_scale)}/10
                                                                    </div>
                                                                    <div className={styles.metricLabel}>
                                                                        Pain Scale
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )}
                                                </>
                                            )}

                                            {item.type === 'visit' && (
                                                <div className={styles.infoGrid}>
                                                    <div className={styles.infoItem}>
                                                        <div className={styles.infoLabel}>Date</div>
                                                        <div className={styles.infoValue}>
                                                            {String(item.data.appointment_date)}
                                                        </div>
                                                    </div>
                                                    <div className={styles.infoItem}>
                                                        <div className={styles.infoLabel}>Time</div>
                                                        <div className={styles.infoValue}>
                                                            {formatTime(item.data.start_time as string)} -{' '}
                                                            {formatTime(item.data.end_time as string)}
                                                        </div>
                                                    </div>
                                                    {Boolean(item.data.notes) && (
                                                        <div
                                                            className={styles.infoItem}
                                                            style={{ gridColumn: '1 / -1' }}
                                                        >
                                                            <div className={styles.infoLabel}>Notes</div>
                                                            <div className={styles.infoValue}>
                                                                {String(item.data.notes)}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            {item.type === 'media' && (
                                                <div 
                                                    className={styles.mediaPreview}
                                                    onClick={() => {
                                                        // Find the media in mediaList by related_id
                                                        const media = mediaList.find(m => m.id === item.related_id);
                                                        if (media) {
                                                            setSelectedMedia(media);
                                                            setShowMediaViewer(true);
                                                        }
                                                    }}
                                                    style={{ cursor: 'pointer' }}
                                                >
                                                    {item.data.file_url && (item.data.media_type === 'progress_photo' || item.data.media_type === 'xray' || item.data.media_type === 'mri' || item.data.media_type === 'ct_scan') ? (
                                                        <img
                                                            src={item.data.file_url as string}
                                                            alt={item.data.title as string || 'Media'}
                                                            className={styles.mediaThumbnail}
                                                        />
                                                    ) : (
                                                        <div className={styles.mediaThumbnail}>
                                                            {item.data.media_type === 'xray' ||
                                                                item.data.media_type === 'mri'
                                                                ? '🩻'
                                                                : item.data.media_type === 'progress_photo'
                                                                    ? '📷'
                                                                    : '📄'}
                                                        </div>
                                                    )}
                                                    <div className={styles.infoItem}>
                                                        <div className={styles.infoLabel}>Title</div>
                                                        <div className={styles.infoValue}>
                                                            {(item.data.title as string) || 'No title'}
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {item.type === 'treatment_plan' && (
                                                <div className={styles.infoGrid}>
                                                    {Boolean(item.data.diagnosis) && (
                                                        <div
                                                            className={styles.infoItem}
                                                            style={{ gridColumn: '1 / -1' }}
                                                        >
                                                            <div className={styles.infoLabel}>
                                                                Diagnosis
                                                            </div>
                                                            <div className={styles.infoValue}>
                                                                {String(item.data.diagnosis)}
                                                            </div>
                                                        </div>
                                                    )}
                                                    {Boolean(item.data.goals) && (
                                                        <div
                                                            className={styles.infoItem}
                                                            style={{ gridColumn: '1 / -1' }}
                                                        >
                                                            <div className={styles.infoLabel}>Goals</div>
                                                            <div className={styles.infoValue}>
                                                                {String(item.data.goals)}
                                                            </div>
                                                        </div>
                                                    )}
                                                    <div className={styles.infoItem}>
                                                        <div className={styles.infoLabel}>Frequency</div>
                                                        <div className={styles.infoValue}>
                                                            {(item.data.frequency as string) || 'Not specified'}
                                                        </div>
                                                    </div>
                                                    <div className={styles.infoItem}>
                                                        <div className={styles.infoLabel}>Duration</div>
                                                        <div className={styles.infoValue}>
                                                            {(item.data.duration as string) || 'Not specified'}
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {item.type === 'admin' && (
                                                <div className={styles.infoItem}>
                                                    <div className={styles.infoLabel}>Description</div>
                                                    <div className={styles.infoValue}>
                                                        {item.data.description as string}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>

            {/* Add Clinical Note Modal */}
            {showNoteModal && (
                <div
                    className={styles.modalOverlay}
                    onClick={() => setShowNoteModal(false)}
                >
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <h2 className={styles.modalTitle}>Add Clinical Note</h2>
                            <button
                                className={styles.closeButton}
                                onClick={() => setShowNoteModal(false)}
                            >
                                ✕
                            </button>
                        </div>
                        <div className={styles.modalBody}>
                            <form onSubmit={handleCreateNote} className={styles.form}>
                                {formError && (
                                    <div className={styles.formError}>{formError}</div>
                                )}

                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Subjective</label>
                                    <textarea
                                        className={styles.textarea}
                                        placeholder="Patient's reported symptoms, concerns, and history..."
                                        value={noteForm.subjective || ''}
                                        onChange={(e) =>
                                            setNoteForm({ ...noteForm, subjective: e.target.value })
                                        }
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Objective</label>
                                    <textarea
                                        className={styles.textarea}
                                        placeholder="Clinical findings, measurements, observations..."
                                        value={noteForm.objective || ''}
                                        onChange={(e) =>
                                            setNoteForm({ ...noteForm, objective: e.target.value })
                                        }
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Assessment</label>
                                    <textarea
                                        className={styles.textarea}
                                        placeholder="Clinical assessment and diagnosis..."
                                        value={noteForm.assessment || ''}
                                        onChange={(e) =>
                                            setNoteForm({ ...noteForm, assessment: e.target.value })
                                        }
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Plan</label>
                                    <textarea
                                        className={styles.textarea}
                                        placeholder="Treatment plan and next steps..."
                                        value={noteForm.plan || ''}
                                        onChange={(e) =>
                                            setNoteForm({ ...noteForm, plan: e.target.value })
                                        }
                                    />
                                </div>

                                <div className={styles.formRow}>
                                    <div className={styles.formGroup}>
                                        <label className={styles.label}>Diagnosis</label>
                                        <input
                                            type="text"
                                            className={styles.input}
                                            placeholder="Working diagnosis"
                                            value={noteForm.diagnosis || ''}
                                            onChange={(e) =>
                                                setNoteForm({ ...noteForm, diagnosis: e.target.value })
                                            }
                                        />
                                    </div>
                                    <div className={styles.formGroup}>
                                        <label className={styles.label}>Pain Scale (0-10)</label>
                                        <input
                                            type="number"
                                            className={styles.input}
                                            min="0"
                                            max="10"
                                            placeholder="0-10"
                                            value={noteForm.pain_scale ?? ''}
                                            onChange={(e) =>
                                                setNoteForm({
                                                    ...noteForm,
                                                    pain_scale: e.target.value
                                                        ? parseInt(e.target.value, 10)
                                                        : undefined,
                                                })
                                            }
                                        />
                                    </div>
                                </div>

                                <div className={styles.formActions}>
                                    <button
                                        type="button"
                                        className={styles.cancelButton}
                                        onClick={() => setShowNoteModal(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className={styles.submitButton}
                                        disabled={submitting}
                                    >
                                        {submitting ? 'Creating...' : 'Create Note'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Media Upload Modal */}
            {showMediaModal && (
                <div className={styles.modalOverlay} onClick={closeMediaModal}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <h2 className={styles.modalTitle}>Upload Media</h2>
                            <button
                                className={styles.closeButton}
                                onClick={closeMediaModal}
                            >
                                ✕
                            </button>
                        </div>
                        <div className={styles.modalBody}>
                            {/* Mode Tabs */}
                            <div className={styles.modeTabs}>
                                <button
                                    type="button"
                                    className={`${styles.modeTab} ${mediaMode === 'upload' ? styles.active : ''}`}
                                    onClick={() => {
                                        stopCamera();
                                        setCapturedImage(null);
                                        setMediaMode('upload');
                                    }}
                                >
                                    📁 Upload File
                                </button>
                                <button
                                    type="button"
                                    className={`${styles.modeTab} ${mediaMode === 'webcam' ? styles.active : ''}`}
                                    onClick={() => {
                                        setMediaFile(null);
                                        setMediaMode('webcam');
                                    }}
                                >
                                    📷 Take Photo
                                </button>
                            </div>

                            {formError && (
                                <div className={styles.formError}>{formError}</div>
                            )}

                            {/* File Upload Mode */}
                            {mediaMode === 'upload' && (
                                <form onSubmit={handleUploadMedia} className={styles.form}>
                                    <div className={styles.formGroup}>
                                        <label className={styles.label}>File *</label>
                                        <input
                                            type="file"
                                            className={styles.input}
                                            accept="image/*,.pdf,.doc,.docx"
                                            onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
                                            required
                                        />
                                    </div>

                                    <div className={styles.formGroup}>
                                        <label className={styles.label}>Media Type</label>
                                        <select
                                            className={styles.select}
                                            value={mediaForm.media_type}
                                            onChange={(e) =>
                                                setMediaForm({ ...mediaForm, media_type: e.target.value })
                                            }
                                        >
                                            <option value="xray">X-Ray</option>
                                            <option value="mri">MRI</option>
                                            <option value="ct_scan">CT Scan</option>
                                            <option value="ultrasound">Ultrasound</option>
                                            <option value="progress_photo">Progress Photo</option>
                                            <option value="exercise_video">Exercise Video</option>
                                            <option value="insurance">Insurance Document</option>
                                            <option value="id_document">ID Document</option>
                                            <option value="referral">Referral</option>
                                            <option value="other">Other</option>
                                        </select>
                                    </div>

                                    <div className={styles.formGroup}>
                                        <label className={styles.label}>Title (optional)</label>
                                        <input
                                            type="text"
                                            className={styles.input}
                                            placeholder="Enter a title for this file"
                                            value={mediaForm.title}
                                            onChange={(e) =>
                                                setMediaForm({ ...mediaForm, title: e.target.value })
                                            }
                                        />
                                    </div>

                                    <div className={styles.formActions}>
                                        <button
                                            type="button"
                                            className={styles.cancelButton}
                                            onClick={closeMediaModal}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            className={styles.submitButton}
                                            disabled={submitting || !mediaFile}
                                        >
                                            {submitting ? 'Uploading...' : 'Upload'}
                                        </button>
                                    </div>
                                </form>
                            )}

                            {/* Webcam Mode */}
                            {mediaMode === 'webcam' && (
                                <div className={styles.form}>
                                    <div className={styles.webcamContainer}>
                                        <div className={styles.videoWrapper}>
                                            {webcamError ? (
                                                <div className={styles.webcamError}>
                                                    <span>⚠️</span>
                                                    <span>{webcamError}</span>
                                                </div>
                                            ) : capturedImage ? (
                                                <img
                                                    src={capturedImage}
                                                    alt="Captured"
                                                    className={styles.capturedPreview}
                                                />
                                            ) : webcamStream ? (
                                                <video
                                                    ref={videoRef}
                                                    autoPlay
                                                    playsInline
                                                    muted
                                                    className={styles.video}
                                                />
                                            ) : (
                                                <div className={styles.webcamPlaceholder}>
                                                    <span>📷</span>
                                                    <span>Camera not started</span>
                                                </div>
                                            )}
                                            <canvas ref={canvasRef} className={styles.canvas} />
                                        </div>

                                        <div className={styles.webcamControls}>
                                            {!webcamStream && !capturedImage && !webcamError && (
                                                <button
                                                    type="button"
                                                    className={styles.startCameraButton}
                                                    onClick={startCamera}
                                                >
                                                    📷 Start Camera
                                                </button>
                                            )}
                                            {webcamError && (
                                                <button
                                                    type="button"
                                                    className={styles.startCameraButton}
                                                    onClick={startCamera}
                                                >
                                                    🔄 Retry
                                                </button>
                                            )}
                                            {webcamStream && !capturedImage && (
                                                <button
                                                    type="button"
                                                    className={styles.captureButton}
                                                    onClick={capturePhoto}
                                                    title="Capture photo"
                                                >
                                                    <div className={styles.captureButtonInner} />
                                                </button>
                                            )}
                                            {capturedImage && (
                                                <button
                                                    type="button"
                                                    className={styles.retakeButton}
                                                    onClick={retakePhoto}
                                                >
                                                    🔄 Retake
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {capturedImage && (
                                        <>
                                            <div className={styles.formGroup}>
                                                <label className={styles.label}>Media Type</label>
                                                <select
                                                    className={styles.select}
                                                    value={mediaForm.media_type}
                                                    onChange={(e) =>
                                                        setMediaForm({ ...mediaForm, media_type: e.target.value })
                                                    }
                                                >
                                                    <option value="progress_photo">Progress Photo</option>
                                                    <option value="id_document">ID Document</option>
                                                    <option value="insurance">Insurance Document</option>
                                                    <option value="referral">Referral</option>
                                                    <option value="other">Other</option>
                                                </select>
                                            </div>

                                            <div className={styles.formGroup}>
                                                <label className={styles.label}>Title (optional)</label>
                                                <input
                                                    type="text"
                                                    className={styles.input}
                                                    placeholder="Enter a title for this photo"
                                                    value={mediaForm.title}
                                                    onChange={(e) =>
                                                        setMediaForm({ ...mediaForm, title: e.target.value })
                                                    }
                                                />
                                            </div>

                                            <div className={styles.formActions}>
                                                <button
                                                    type="button"
                                                    className={styles.cancelButton}
                                                    onClick={closeMediaModal}
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    type="button"
                                                    className={styles.submitButton}
                                                    onClick={handleWebcamUpload}
                                                    disabled={submitting}
                                                >
                                                    {submitting ? 'Uploading...' : 'Use Photo'}
                                                </button>
                                            </div>
                                        </>
                                    )}

                                    {!capturedImage && (
                                        <div className={styles.formActions}>
                                            <button
                                                type="button"
                                                className={styles.cancelButton}
                                                onClick={closeMediaModal}
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Media Viewer Modal */}
            {showMediaViewer && selectedMedia && (
                <div className={styles.modalOverlay} onClick={() => setShowMediaViewer(false)}>
                    <div className={styles.mediaViewerModal} onClick={(e) => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <h2 className={styles.modalTitle}>
                                {selectedMedia.title || 'Media Viewer'}
                            </h2>
                            <button
                                className={styles.closeButton}
                                onClick={() => setShowMediaViewer(false)}
                            >
                                ✕
                            </button>
                        </div>
                        <div className={styles.mediaViewerBody}>
                            {selectedMedia.file_url && (selectedMedia.media_type === 'progress_photo' || selectedMedia.media_type === 'xray' || selectedMedia.media_type === 'mri' || selectedMedia.media_type === 'ct_scan' || selectedMedia.media_type === 'ultrasound') ? (
                                <img
                                    src={selectedMedia.file_url}
                                    alt={selectedMedia.title || 'Media'}
                                    className={styles.mediaViewerImage}
                                />
                            ) : (
                                <div className={styles.mediaViewerPlaceholder}>
                                    <span className={styles.mediaViewerIcon}>
                                        {selectedMedia.media_type === 'xray' || selectedMedia.media_type === 'mri' ? '🩻' : selectedMedia.media_type === 'progress_photo' ? '📷' : '📄'}
                                    </span>
                                    <p>Preview not available for this file type</p>
                                    <a
                                        href={selectedMedia.file_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={styles.downloadLink}
                                    >
                                        Download File
                                    </a>
                                </div>
                            )}
                            <div className={styles.mediaViewerInfo}>
                                <div className={styles.mediaViewerInfoItem}>
                                    <span className={styles.mediaViewerLabel}>Type:</span>
                                    <span>{selectedMedia.media_type_display}</span>
                                </div>
                                <div className={styles.mediaViewerInfoItem}>
                                    <span className={styles.mediaViewerLabel}>Uploaded:</span>
                                    <span>{new Date(selectedMedia.created_at).toLocaleString()}</span>
                                </div>
                                <div className={styles.mediaViewerInfoItem}>
                                    <span className={styles.mediaViewerLabel}>By:</span>
                                    <span>{selectedMedia.uploaded_by_details.full_name}</span>
                                </div>
                                {selectedMedia.tags && selectedMedia.tags.length > 0 && (
                                    <div className={styles.mediaViewerInfoItem}>
                                        <span className={styles.mediaViewerLabel}>Tags:</span>
                                        <span>{selectedMedia.tags.join(', ')}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
