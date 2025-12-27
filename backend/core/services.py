"""
Patient Timeline Service
Aggregates data from multiple sources into a unified timeline.
"""
from dataclasses import dataclass
from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional
from django.db.models import Q
from django.contrib.auth import get_user_model
from .models import Appointment, ClinicalNote, PatientMedia, AdministrativeEvent, TreatmentPlan

User = get_user_model()


@dataclass
class TimelineItem:
    """Unified timeline item structure."""
    id: str
    type: str  # 'visit', 'note', 'media', 'admin', 'treatment_plan'
    timestamp: datetime
    author_id: int
    author_name: str
    author_role: str
    data: Dict[str, Any]
    related_id: int


@dataclass
class PatientAlert:
    """Alert structure for patient summary."""
    id: str
    type: str  # 'warning', 'info', 'error'
    message: str
    severity: int  # 1-5, 5 being most severe
    related_type: Optional[str] = None
    related_id: Optional[int] = None


class PatientTimelineService:
    """
    Service to aggregate and manage patient timeline data.
    """
    
    def __init__(self, patient_id: int, viewer_role: str = 'doctor'):
        self.patient_id = patient_id
        self.viewer_role = viewer_role
        self.patient = User.objects.filter(id=patient_id, role='patient').first()
    
    def get_timeline(
        self,
        limit: int = 50,
        offset: int = 0,
        types: Optional[List[str]] = None,
        date_from: Optional[datetime] = None,
        date_to: Optional[datetime] = None,
        author_id: Optional[int] = None
    ) -> List[Dict[str, Any]]:
        """
        Get unified timeline for the patient.
        Returns a list of timeline items sorted by timestamp (newest first).
        """
        if not self.patient:
            return []
        
        items = []
        
        # Get appointments (visits)
        if types is None or 'visit' in types:
            items.extend(self._get_visit_items(date_from, date_to, author_id))
        
        # Get clinical notes (doctor only can see full details)
        if types is None or 'note' in types:
            items.extend(self._get_note_items(date_from, date_to, author_id))
        
        # Get media
        if types is None or 'media' in types:
            items.extend(self._get_media_items(date_from, date_to, author_id))
        
        # Get administrative events
        if types is None or 'admin' in types:
            items.extend(self._get_admin_items(date_from, date_to, author_id))
        
        # Get treatment plans
        if types is None or 'treatment_plan' in types:
            items.extend(self._get_treatment_plan_items(date_from, date_to, author_id))
        
        # Sort by timestamp descending
        items.sort(key=lambda x: x['timestamp'], reverse=True)
        
        # Apply pagination
        return items[offset:offset + limit]
    
    def _get_visit_items(
        self,
        date_from: Optional[datetime] = None,
        date_to: Optional[datetime] = None,
        author_id: Optional[int] = None
    ) -> List[Dict[str, Any]]:
        """Get appointment items for timeline."""
        queryset = Appointment.objects.filter(patient_id=self.patient_id)
        
        if date_from:
            queryset = queryset.filter(appointment_date__gte=date_from.date())
        if date_to:
            queryset = queryset.filter(appointment_date__lte=date_to.date())
        if author_id:
            queryset = queryset.filter(doctor_id=author_id)
        
        items = []
        for apt in queryset.select_related('doctor'):
            timestamp = datetime.combine(apt.appointment_date, apt.start_time)
            items.append({
                'id': f'visit_{apt.id}',
                'type': 'visit',
                'timestamp': timestamp.isoformat(),
                'author_id': apt.doctor_id,
                'author_name': f"{apt.doctor.first_name} {apt.doctor.last_name}".strip() or apt.doctor.username,
                'author_role': apt.doctor.role,
                'related_id': apt.id,
                'data': {
                    'appointment_date': str(apt.appointment_date),
                    'start_time': str(apt.start_time),
                    'end_time': str(apt.end_time),
                    'status': apt.status,
                    'status_display': apt.get_status_display(),
                    'notes': apt.notes if self.viewer_role == 'doctor' else None,
                    'source': apt.source,
                }
            })
        return items
    
    def _get_note_items(
        self,
        date_from: Optional[datetime] = None,
        date_to: Optional[datetime] = None,
        author_id: Optional[int] = None
    ) -> List[Dict[str, Any]]:
        """Get clinical note items for timeline."""
        queryset = ClinicalNote.objects.filter(patient_id=self.patient_id)
        
        if date_from:
            queryset = queryset.filter(created_at__gte=date_from)
        if date_to:
            queryset = queryset.filter(created_at__lte=date_to)
        if author_id:
            queryset = queryset.filter(author_id=author_id)
        
        items = []
        for note in queryset.select_related('author', 'appointment'):
            # Both doctors and staff can see full clinical notes
            data = {
                'subjective': note.subjective,
                'objective': note.objective,
                'assessment': note.assessment,
                'plan': note.plan,
                'diagnosis': note.diagnosis,
                'pain_scale': note.pain_scale,
                'rom_notes': note.rom_notes,
                'strength_notes': note.strength_notes,
                'exercise_prescription': note.exercise_prescription,
                'progress_notes': note.progress_notes,
                'is_finalized': note.is_finalized,
                'version': note.version,
                'appointment_id': note.appointment_id,
            }
            
            items.append({
                'id': f'note_{note.id}',
                'type': 'note',
                'timestamp': note.created_at.isoformat(),
                'author_id': note.author_id,
                'author_name': f"{note.author.first_name} {note.author.last_name}".strip() or note.author.username,
                'author_role': note.author.role,
                'related_id': note.id,
                'data': data
            })
        return items
    
    def _get_media_items(
        self,
        date_from: Optional[datetime] = None,
        date_to: Optional[datetime] = None,
        author_id: Optional[int] = None
    ) -> List[Dict[str, Any]]:
        """Get media items for timeline."""
        queryset = PatientMedia.objects.filter(patient_id=self.patient_id)
        
        if date_from:
            queryset = queryset.filter(created_at__gte=date_from)
        if date_to:
            queryset = queryset.filter(created_at__lte=date_to)
        if author_id:
            queryset = queryset.filter(uploaded_by_id=author_id)
        
        # Both doctors and staff can see all media types
        
        items = []
        for media in queryset.select_related('uploaded_by'):
            items.append({
                'id': f'media_{media.id}',
                'type': 'media',
                'timestamp': media.created_at.isoformat(),
                'author_id': media.uploaded_by_id,
                'author_name': f"{media.uploaded_by.first_name} {media.uploaded_by.last_name}".strip() or media.uploaded_by.username,
                'author_role': media.uploaded_by.role,
                'related_id': media.id,
                'data': {
                    'file_url': media.file.url if media.file else None,
                    'media_type': media.media_type,
                    'media_type_display': media.get_media_type_display(),
                    'title': media.title,
                    'tags': media.tags,
                    'annotations': media.annotations if self.viewer_role == 'doctor' else {},
                    'appointment_id': media.appointment_id,
                    'clinical_note_id': media.clinical_note_id,
                }
            })
        return items
    
    def _get_admin_items(
        self,
        date_from: Optional[datetime] = None,
        date_to: Optional[datetime] = None,
        author_id: Optional[int] = None
    ) -> List[Dict[str, Any]]:
        """Get administrative event items for timeline."""
        queryset = AdministrativeEvent.objects.filter(patient_id=self.patient_id)
        
        if date_from:
            queryset = queryset.filter(created_at__gte=date_from)
        if date_to:
            queryset = queryset.filter(created_at__lte=date_to)
        if author_id:
            queryset = queryset.filter(created_by_id=author_id)
        
        items = []
        for event in queryset.select_related('created_by'):
            items.append({
                'id': f'admin_{event.id}',
                'type': 'admin',
                'timestamp': event.created_at.isoformat(),
                'author_id': event.created_by_id,
                'author_name': f"{event.created_by.first_name} {event.created_by.last_name}".strip() or event.created_by.username,
                'author_role': event.created_by.role,
                'related_id': event.id,
                'data': {
                    'event_type': event.event_type,
                    'event_type_display': event.get_event_type_display(),
                    'description': event.description,
                    'metadata': event.metadata,
                }
            })
        return items
    
    def _get_treatment_plan_items(
        self,
        date_from: Optional[datetime] = None,
        date_to: Optional[datetime] = None,
        author_id: Optional[int] = None
    ) -> List[Dict[str, Any]]:
        """Get treatment plan items for timeline."""
        queryset = TreatmentPlan.objects.filter(patient_id=self.patient_id)
        
        if date_from:
            queryset = queryset.filter(created_at__gte=date_from)
        if date_to:
            queryset = queryset.filter(created_at__lte=date_to)
        if author_id:
            queryset = queryset.filter(doctor_id=author_id)
        
        items = []
        for plan in queryset.select_related('doctor'):
            # Staff can see limited info
            if self.viewer_role == 'staff':
                data = {
                    'title': plan.title,
                    'status': plan.status,
                    'start_date': str(plan.start_date),
                    'end_date': str(plan.end_date) if plan.end_date else None,
                }
            else:
                data = {
                    'title': plan.title,
                    'diagnosis': plan.diagnosis,
                    'goals': plan.goals,
                    'interventions': plan.interventions,
                    'frequency': plan.frequency,
                    'duration': plan.duration,
                    'status': plan.status,
                    'start_date': str(plan.start_date),
                    'end_date': str(plan.end_date) if plan.end_date else None,
                    'discharge_summary': plan.discharge_summary,
                }
            
            items.append({
                'id': f'treatment_plan_{plan.id}',
                'type': 'treatment_plan',
                'timestamp': plan.created_at.isoformat(),
                'author_id': plan.doctor_id,
                'author_name': f"{plan.doctor.first_name} {plan.doctor.last_name}".strip() or plan.doctor.username,
                'author_role': plan.doctor.role,
                'related_id': plan.id,
                'data': data
            })
        return items
    
    def get_summary(self) -> Dict[str, Any]:
        """
        Get patient summary with alerts and key information.
        """
        if not self.patient:
            return {}
        
        # Get last appointment
        last_visit = Appointment.objects.filter(
            patient_id=self.patient_id,
            status='completed'
        ).order_by('-appointment_date', '-start_time').first()
        
        # Get next appointment
        from django.utils import timezone
        today = timezone.now().date()
        next_appointment = Appointment.objects.filter(
            patient_id=self.patient_id,
            appointment_date__gte=today,
            status='scheduled'
        ).order_by('appointment_date', 'start_time').first()
        
        # Get active treatment plan
        active_plan = TreatmentPlan.objects.filter(
            patient_id=self.patient_id,
            status='active'
        ).first()
        
        # Get assigned doctors (from recent appointments)
        doctor_ids = Appointment.objects.filter(
            patient_id=self.patient_id
        ).values_list('doctor_id', flat=True).distinct()[:5]
        doctors = User.objects.filter(id__in=doctor_ids)
        
        # Generate alerts
        alerts = self._generate_alerts()
        
        return {
            'patient': {
                'id': self.patient.id,
                'username': self.patient.username,
                'first_name': self.patient.first_name,
                'last_name': self.patient.last_name,
                'full_name': f"{self.patient.first_name} {self.patient.last_name}".strip() or self.patient.username,
                'email': self.patient.email,
                'phone': self.patient.phone,
                'date_of_birth': str(self.patient.date_of_birth) if self.patient.date_of_birth else None,
                'gender': self.patient.gender,
                'medical_alerts': self.patient.medical_alerts if self.viewer_role == 'doctor' else None,
                'current_diagnosis': self.patient.current_diagnosis if self.viewer_role == 'doctor' else None,
            },
            'last_visit': {
                'id': last_visit.id,
                'date': str(last_visit.appointment_date),
                'doctor_name': f"{last_visit.doctor.first_name} {last_visit.doctor.last_name}".strip() or last_visit.doctor.username,
            } if last_visit else None,
            'next_appointment': {
                'id': next_appointment.id,
                'date': str(next_appointment.appointment_date),
                'time': str(next_appointment.start_time),
                'doctor_name': f"{next_appointment.doctor.first_name} {next_appointment.doctor.last_name}".strip() or next_appointment.doctor.username,
            } if next_appointment else None,
            'active_treatment_plan': {
                'id': active_plan.id,
                'title': active_plan.title,
                'diagnosis': active_plan.diagnosis if self.viewer_role == 'doctor' else None,
                'goals': active_plan.goals if self.viewer_role == 'doctor' else None,
            } if active_plan else None,
            'assigned_doctors': [
                {
                    'id': doc.id,
                    'name': f"{doc.first_name} {doc.last_name}".strip() or doc.username,
                } for doc in doctors
            ],
            'alerts': alerts,
        }
    
    def _generate_alerts(self) -> List[Dict[str, Any]]:
        """Generate alerts for patient based on data analysis."""
        alerts = []
        
        if not self.patient:
            return alerts
        
        # Only doctors see clinical alerts
        if self.viewer_role != 'doctor':
            return alerts
        
        from django.utils import timezone
        today = timezone.now()
        
        # Alert 1: Completed appointments without clinical notes
        completed_without_notes = Appointment.objects.filter(
            patient_id=self.patient_id,
            status='completed'
        ).exclude(
            id__in=ClinicalNote.objects.filter(
                patient_id=self.patient_id
            ).values_list('appointment_id', flat=True)
        ).count()
        
        if completed_without_notes > 0:
            alerts.append({
                'id': 'missing_notes',
                'type': 'warning',
                'message': f'{completed_without_notes} completed visit(s) missing clinical notes',
                'severity': 4,
                'related_type': 'appointment',
            })
        
        # Alert 2: Gap in visits (no visits in last 30 days if has active treatment)
        active_plan = TreatmentPlan.objects.filter(
            patient_id=self.patient_id,
            status='active'
        ).exists()
        
        if active_plan:
            last_visit = Appointment.objects.filter(
                patient_id=self.patient_id,
                status='completed'
            ).order_by('-appointment_date').first()
            
            if last_visit:
                days_since = (today.date() - last_visit.appointment_date).days
                if days_since > 14:
                    alerts.append({
                        'id': 'visit_gap',
                        'type': 'warning',
                        'message': f'No visit in {days_since} days with active treatment plan',
                        'severity': 3,
                        'related_type': 'treatment_plan',
                    })
        
        # Alert 3: Medical alerts present
        if self.patient.medical_alerts:
            alerts.append({
                'id': 'medical_alert',
                'type': 'error',
                'message': 'Patient has medical alerts/precautions',
                'severity': 5,
            })
        
        return alerts
