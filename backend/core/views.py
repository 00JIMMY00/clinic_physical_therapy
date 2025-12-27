from django.http import JsonResponse
from django.views import View
from django.contrib.auth import get_user_model
from rest_framework.views import APIView
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated, AllowAny, BasePermission
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import OrderingFilter, SearchFilter
from .models import Appointment, ClinicalNote, PatientMedia, AdministrativeEvent, TreatmentPlan
from .serializers import (
    UserSerializer, UserMinimalSerializer, AppointmentSerializer,
    PatientDetailSerializer, ClinicalNoteSerializer, PatientMediaSerializer,
    TreatmentPlanSerializer, AdministrativeEventSerializer
)
from .services import PatientTimelineService

User = get_user_model()


class HealthCheckView(APIView):
    """Health check endpoint for the API."""
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({
            'status': 'healthy',
            'message': 'Clinic Management System API is running'
        })


class UserProfileView(APIView):
    """Get current user's profile information."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)


class PatientListView(APIView):
    """List all patients for dropdown selections."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        patients = User.objects.filter(role='patient')
        serializer = UserMinimalSerializer(patients, many=True)
        return Response(serializer.data)


class DoctorListView(APIView):
    """List all doctors for dropdown selections."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        doctors = User.objects.filter(role='doctor')
        serializer = UserMinimalSerializer(doctors, many=True)
        return Response(serializer.data)


class AppointmentViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing appointments.
    Provides CRUD operations for appointments.
    """
    serializer_class = AppointmentSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['status', 'appointment_date', 'patient', 'doctor', 'source']
    search_fields = ['patient__first_name', 'patient__last_name', 'patient__phone', 'doctor__first_name', 'doctor__last_name']
    ordering_fields = ['appointment_date', 'start_time', 'created_at']
    ordering = ['-appointment_date', '-start_time']

    def get_queryset(self):
        """
        Filter appointments based on user role.
        - Patients see only their own appointments
        - Doctors see appointments assigned to them
        - Staff see all appointments
        """
        user = self.request.user
        queryset = Appointment.objects.select_related('patient', 'doctor')

        if user.role == 'patient':
            return queryset.filter(patient=user)
        elif user.role == 'doctor':
            return queryset.filter(doctor=user)
        else:
            # Staff can see all
            return queryset.all()

    def perform_create(self, serializer):
        """Set source to offline when staff creates appointment."""
        serializer.save(source='offline')

    @action(detail=True, methods=['post'])
    def check_in(self, request, pk=None):
        """Check in a patient for their appointment."""
        appointment = self.get_object()
        if appointment.status != 'scheduled':
            return Response(
                {'error': 'Only scheduled appointments can be checked in.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        appointment.status = 'checked_in'
        appointment.save()
        serializer = self.get_serializer(appointment)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def start_waiting(self, request, pk=None):
        """Move patient to waiting status."""
        appointment = self.get_object()
        if appointment.status != 'checked_in':
            return Response(
                {'error': 'Only checked-in appointments can be moved to waiting.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        appointment.status = 'waiting'
        appointment.save()
        serializer = self.get_serializer(appointment)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def start_session(self, request, pk=None):
        """Start the appointment session."""
        appointment = self.get_object()
        if appointment.status not in ['checked_in', 'waiting']:
            return Response(
                {'error': 'Only checked-in or waiting appointments can start a session.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        appointment.status = 'in_session'
        appointment.save()
        serializer = self.get_serializer(appointment)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        """Mark an appointment as completed."""
        appointment = self.get_object()
        if appointment.status not in ['in_session', 'scheduled', 'checked_in', 'waiting']:
            return Response(
                {'error': 'This appointment cannot be completed.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        appointment.status = 'completed'
        appointment.save()
        serializer = self.get_serializer(appointment)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        """Cancel an appointment."""
        appointment = self.get_object()
        if appointment.status == 'cancelled':
            return Response(
                {'error': 'Appointment is already cancelled.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        if appointment.status == 'completed':
            return Response(
                {'error': 'Completed appointments cannot be cancelled.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        appointment.status = 'cancelled'
        appointment.save()
        serializer = self.get_serializer(appointment)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def no_show(self, request, pk=None):
        """Mark an appointment as no-show."""
        appointment = self.get_object()
        if appointment.status not in ['scheduled', 'checked_in', 'waiting']:
            return Response(
                {'error': 'This appointment cannot be marked as no-show.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        appointment.status = 'no_show'
        appointment.save()
        serializer = self.get_serializer(appointment)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        """Generic status update action."""
        appointment = self.get_object()
        new_status = request.data.get('status')
        
        valid_statuses = [s[0] for s in Appointment.STATUS_CHOICES]
        if new_status not in valid_statuses:
            return Response(
                {'error': f'Invalid status. Must be one of: {", ".join(valid_statuses)}'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        appointment.status = new_status
        appointment.save()
        serializer = self.get_serializer(appointment)
        return Response(serializer.data)


class PatientViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing patients.
    Provides CRUD operations for patient users.
    """
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    search_fields = ['username', 'first_name', 'last_name', 'email', 'phone']
    ordering_fields = ['first_name', 'last_name', 'email', 'date_joined']
    ordering = ['first_name', 'last_name']

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return PatientDetailSerializer
        return UserSerializer

    def get_queryset(self):
        """
        Return only users with role='patient'.
        Staff and doctors can view all patients.
        Patients cannot access this endpoint.
        """
        user = self.request.user
        if user.role == 'patient':
            # Patients cannot view other patients
            return User.objects.none()
        return User.objects.filter(role='patient')

    def perform_create(self, serializer):
        """Ensure new users are created with patient role."""
        serializer.save(role='patient')
    
    @action(detail=True, methods=['get'])
    def timeline(self, request, pk=None):
        """
        Get unified timeline for a patient.
        Aggregates visits, notes, media, and admin events.
        """
        patient = self.get_object()
        
        # Get query params
        limit = int(request.query_params.get('limit', 50))
        offset = int(request.query_params.get('offset', 0))
        types = request.query_params.getlist('type')
        
        service = PatientTimelineService(
            patient_id=patient.id,
            viewer_role=request.user.role
        )
        
        timeline = service.get_timeline(
            limit=limit,
            offset=offset,
            types=types if types else None
        )
        
        return Response({
            'patient_id': patient.id,
            'items': timeline,
            'count': len(timeline),
            'offset': offset,
            'limit': limit
        })
    
    @action(detail=True, methods=['get'])
    def summary(self, request, pk=None):
        """
        Get patient summary with alerts and key information.
        """
        patient = self.get_object()
        
        service = PatientTimelineService(
            patient_id=patient.id,
            viewer_role=request.user.role
        )
        
        summary = service.get_summary()
        return Response(summary)
    
    @action(detail=True, methods=['get', 'post'])
    def notes(self, request, pk=None):
        """
        Get or create clinical notes for a patient.
        """
        patient = self.get_object()
        
        if request.method == 'GET':
            # Staff can only see limited note info
            notes = ClinicalNote.objects.filter(patient=patient).select_related('author', 'appointment')
            serializer = ClinicalNoteSerializer(notes, many=True, context={'request': request})
            
            # Filter out clinical details for staff
            data = serializer.data
            if request.user.role == 'staff':
                for note in data:
                    # Staff sees only metadata, not clinical content
                    for field in ['subjective', 'objective', 'assessment', 'plan', 'diagnosis',
                                  'rom_notes', 'strength_notes', 'exercise_prescription', 'progress_notes']:
                        note[field] = None
            
            return Response(data)
        
        elif request.method == 'POST':
            # Doctors and staff can create clinical notes
            if request.user.role not in ['doctor', 'staff']:
                return Response(
                    {'error': 'Only doctors and staff can create clinical notes.'},
                    status=status.HTTP_403_FORBIDDEN
                )
            
            data = request.data.copy()
            data['patient'] = patient.id
            serializer = ClinicalNoteSerializer(data=data, context={'request': request})
            
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['get', 'post'], parser_classes=[MultiPartParser, FormParser])
    def media(self, request, pk=None):
        """
        Get or upload media for a patient.
        """
        patient = self.get_object()
        
        if request.method == 'GET':
            media = PatientMedia.objects.filter(patient=patient).select_related('uploaded_by')
            # Both doctors and staff can see all media
            serializer = PatientMediaSerializer(media, many=True, context={'request': request})
            return Response(serializer.data)
        
        elif request.method == 'POST':
            data = request.data.copy()
            data['patient'] = patient.id
            # Both doctors and staff can upload any media type
            
            serializer = PatientMediaSerializer(data=data, context={'request': request})
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['get', 'post'])
    def treatment_plans(self, request, pk=None):
        """
        Get or create treatment plans for a patient.
        """
        patient = self.get_object()
        
        if request.method == 'GET':
            plans = TreatmentPlan.objects.filter(patient=patient).select_related('doctor')
            serializer = TreatmentPlanSerializer(plans, many=True, context={'request': request})
            
            # Staff sees limited info
            data = serializer.data
            if request.user.role == 'staff':
                for plan in data:
                    plan['diagnosis'] = None
                    plan['goals'] = None
                    plan['interventions'] = None
                    plan['discharge_summary'] = None
            
            return Response(data)
        
        elif request.method == 'POST':
            # Only doctors can create treatment plans
            if request.user.role != 'doctor':
                return Response(
                    {'error': 'Only doctors can create treatment plans.'},
                    status=status.HTTP_403_FORBIDDEN
                )
            
            data = request.data.copy()
            data['patient'] = patient.id
            serializer = TreatmentPlanSerializer(data=data, context={'request': request})
            
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['get', 'post'])
    def admin_events(self, request, pk=None):
        """
        Get or create administrative events for a patient.
        """
        patient = self.get_object()
        
        if request.method == 'GET':
            events = AdministrativeEvent.objects.filter(patient=patient).select_related('created_by')
            serializer = AdministrativeEventSerializer(events, many=True, context={'request': request})
            return Response(serializer.data)
        
        elif request.method == 'POST':
            data = request.data.copy()
            data['patient'] = patient.id
            serializer = AdministrativeEventSerializer(data=data, context={'request': request})
            
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ClinicalNoteViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing clinical notes.
    Doctors and staff can create/edit notes.
    """
    serializer_class = ClinicalNoteSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_fields = ['patient', 'appointment', 'author', 'is_finalized']
    ordering = ['-created_at']
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'patient':
            return ClinicalNote.objects.none()
        # Doctors and staff can see all notes
        return ClinicalNote.objects.all().select_related('patient', 'author', 'appointment')
    
    def create(self, request, *args, **kwargs):
        if request.user.role not in ['doctor', 'staff']:
            return Response(
                {'error': 'Only doctors and staff can create clinical notes.'},
                status=status.HTTP_403_FORBIDDEN
            )
        return super().create(request, *args, **kwargs)
    
    @action(detail=True, methods=['post'])
    def finalize(self, request, pk=None):
        """Mark a clinical note as finalized (immutable)."""
        note = self.get_object()
        if note.author != request.user:
            return Response(
                {'error': 'Only the author can finalize this note.'},
                status=status.HTTP_403_FORBIDDEN
            )
        note.is_finalized = True
        note.save()
        serializer = self.get_serializer(note)
        return Response(serializer.data)


class TreatmentPlanViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing treatment plans.
    Only doctors can create/edit plans.
    """
    serializer_class = TreatmentPlanSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_fields = ['patient', 'doctor', 'status']
    ordering = ['-created_at']
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'patient':
            return TreatmentPlan.objects.none()
        return TreatmentPlan.objects.all().select_related('patient', 'doctor')
    
    def create(self, request, *args, **kwargs):
        if request.user.role != 'doctor':
            return Response(
                {'error': 'Only doctors can create treatment plans.'},
                status=status.HTTP_403_FORBIDDEN
            )
        return super().create(request, *args, **kwargs)


class PatientMediaViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing patient media.
    """
    serializer_class = PatientMediaSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_fields = ['patient', 'media_type', 'uploaded_by']
    ordering = ['-created_at']
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'patient':
            return PatientMedia.objects.none()
        # Both doctors and staff can see all media
        return PatientMedia.objects.all().select_related('patient', 'uploaded_by')

