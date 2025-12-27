from rest_framework import serializers
from django.contrib.auth import get_user_model
from dj_rest_auth.registration.serializers import RegisterSerializer as BaseRegisterSerializer
from .models import Appointment, ClinicalNote, PatientMedia, AdministrativeEvent, TreatmentPlan

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    """
    Serializer for User model
    """
    full_name = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name', 'role', 'phone',
            'full_name', 'date_of_birth', 'gender', 'address',
            'insurance_provider', 'insurance_policy_number', 'insurance_expiry',
            'emergency_contact_name', 'emergency_contact_phone', 'emergency_contact_relationship',
            'communication_preferences', 'behavioral_notes',
            'medical_alerts', 'current_diagnosis'
        ]
        read_only_fields = ['id']
    
    def get_full_name(self, obj):
        if obj.first_name and obj.last_name:
            return f"{obj.first_name} {obj.last_name}"
        return obj.username


class UserMinimalSerializer(serializers.ModelSerializer):
    """
    Minimal serializer for User (used in nested representations)
    """
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'full_name', 'role', 'phone']
        read_only_fields = ['id']

    def get_full_name(self, obj):
        if obj.first_name and obj.last_name:
            return f"{obj.first_name} {obj.last_name}"
        return obj.username


class RegisterSerializer(BaseRegisterSerializer):
    """
    Custom registration serializer that includes role and phone
    """
    role = serializers.ChoiceField(
        choices=User.ROLE_CHOICES,
        default='patient'
    )
    phone = serializers.CharField(max_length=20, required=False, allow_blank=True)
    first_name = serializers.CharField(max_length=150, required=False)
    last_name = serializers.CharField(max_length=150, required=False)

    def get_cleaned_data(self):
        data = super().get_cleaned_data()
        data['role'] = self.validated_data.get('role', 'patient')
        data['phone'] = self.validated_data.get('phone', '')
        data['first_name'] = self.validated_data.get('first_name', '')
        data['last_name'] = self.validated_data.get('last_name', '')
        return data

    def save(self, request):
        user = super().save(request)
        user.role = self.validated_data.get('role', 'patient')
        user.phone = self.validated_data.get('phone', '')
        user.first_name = self.validated_data.get('first_name', '')
        user.last_name = self.validated_data.get('last_name', '')
        user.save()
        return user


class AppointmentSerializer(serializers.ModelSerializer):
    """
    Serializer for Appointment model
    """
    patient_details = UserMinimalSerializer(source='patient', read_only=True)
    doctor_details = UserMinimalSerializer(source='doctor', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    source_display = serializers.CharField(source='get_source_display', read_only=True)

    class Meta:
        model = Appointment
        fields = [
            'id', 'source', 'source_display',
            'patient', 'patient_details', 'doctor', 'doctor_details',
            'appointment_date', 'start_time', 'end_time',
            'status', 'status_display', 'notes',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'source', 'created_at', 'updated_at']

    def validate(self, data):
        # Validate that start_time is before end_time
        start_time = data.get('start_time') or (self.instance.start_time if self.instance else None)
        end_time = data.get('end_time') or (self.instance.end_time if self.instance else None)
        
        if start_time and end_time:
            if start_time >= end_time:
                raise serializers.ValidationError({
                    'end_time': 'End time must be after start time.'
                })

        # Validate patient role
        patient = data.get('patient')
        if patient and patient.role != 'patient':
            raise serializers.ValidationError({
                'patient': 'Selected user must have the patient role.'
            })

        # Validate doctor role
        doctor = data.get('doctor') or (self.instance.doctor if self.instance else None)
        if doctor and hasattr(doctor, 'role') and doctor.role != 'doctor':
            raise serializers.ValidationError({
                'doctor': 'Selected user must have the doctor role.'
            })

        # Double-booking prevention
        appointment_date = data.get('appointment_date') or (self.instance.appointment_date if self.instance else None)
        
        if doctor and appointment_date and start_time and end_time:
            # Find overlapping appointments for the same doctor on the same day
            overlapping = Appointment.objects.filter(
                doctor=doctor,
                appointment_date=appointment_date,
                status__in=['scheduled', 'checked_in', 'waiting', 'in_session'],
            ).exclude(
                # Exclude current appointment if updating
                pk=self.instance.pk if self.instance else None
            ).filter(
                # Check for time overlap: (new_start < existing_end) AND (new_end > existing_start)
                start_time__lt=end_time,
                end_time__gt=start_time
            )
            
            if overlapping.exists():
                conflict = overlapping.first()
                raise serializers.ValidationError({
                    'doctor': f'Doctor is already booked from {conflict.start_time.strftime("%H:%M")} to {conflict.end_time.strftime("%H:%M")} on this date. Please choose a different time or doctor.'
                })

        return data


class PatientDetailSerializer(serializers.ModelSerializer):
    """
    Detailed serializer for patient profiles with role-based field visibility.
    """
    full_name = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name', 'role', 'phone',
            'full_name', 'date_of_birth', 'gender', 'address',
            'insurance_provider', 'insurance_policy_number', 'insurance_expiry',
            'emergency_contact_name', 'emergency_contact_phone', 'emergency_contact_relationship',
            'communication_preferences', 'behavioral_notes',
            'medical_alerts', 'current_diagnosis'
        ]
        read_only_fields = ['id', 'username', 'role']
    
    def get_full_name(self, obj):
        if obj.first_name and obj.last_name:
            return f"{obj.first_name} {obj.last_name}"
        return obj.username
    
    def to_representation(self, instance):
        """Restrict fields based on viewer role."""
        data = super().to_representation(instance)
        request = self.context.get('request')
        
        if request and hasattr(request, 'user'):
            viewer = request.user
            # Staff cannot see clinical data
            if viewer.role == 'staff':
                data.pop('medical_alerts', None)
                data.pop('current_diagnosis', None)
        
        return data


class ClinicalNoteSerializer(serializers.ModelSerializer):
    """
    Serializer for clinical notes (SOAP format).
    """
    author_details = UserMinimalSerializer(source='author', read_only=True)
    
    class Meta:
        model = ClinicalNote
        fields = [
            'id', 'patient', 'appointment', 'author', 'author_details',
            'subjective', 'objective', 'assessment', 'plan',
            'diagnosis', 'pain_scale', 'rom_notes', 'strength_notes',
            'exercise_prescription', 'progress_notes',
            'is_finalized', 'version', 'parent_note',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'author', 'version', 'created_at', 'updated_at']
    
    def validate(self, data):
        # Prevent editing finalized notes
        if self.instance and self.instance.is_finalized:
            raise serializers.ValidationError(
                "Cannot edit a finalized clinical note. Create a new version instead."
            )
        return data
    
    def create(self, validated_data):
        # Set author to current user
        validated_data['author'] = self.context['request'].user
        return super().create(validated_data)


class PatientMediaSerializer(serializers.ModelSerializer):
    """
    Serializer for patient media uploads.
    """
    uploaded_by_details = UserMinimalSerializer(source='uploaded_by', read_only=True)
    file_url = serializers.SerializerMethodField()
    media_type_display = serializers.CharField(source='get_media_type_display', read_only=True)
    
    class Meta:
        model = PatientMedia
        fields = [
            'id', 'patient', 'appointment', 'clinical_note',
            'uploaded_by', 'uploaded_by_details',
            'file', 'file_url', 'media_type', 'media_type_display',
            'title', 'tags', 'annotations',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'uploaded_by', 'created_at', 'updated_at']
    
    def get_file_url(self, obj):
        if obj.file:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.file.url)
            return obj.file.url
        return None
    
    def create(self, validated_data):
        validated_data['uploaded_by'] = self.context['request'].user
        return super().create(validated_data)


class TreatmentPlanSerializer(serializers.ModelSerializer):
    """
    Serializer for treatment plans.
    """
    doctor_details = UserMinimalSerializer(source='doctor', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = TreatmentPlan
        fields = [
            'id', 'patient', 'doctor', 'doctor_details',
            'title', 'diagnosis', 'goals', 'interventions',
            'frequency', 'duration', 'status', 'status_display',
            'start_date', 'end_date', 'discharge_summary',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'doctor', 'created_at', 'updated_at']
    
    def create(self, validated_data):
        validated_data['doctor'] = self.context['request'].user
        return super().create(validated_data)


class AdministrativeEventSerializer(serializers.ModelSerializer):
    """
    Serializer for administrative events.
    """
    created_by_details = UserMinimalSerializer(source='created_by', read_only=True)
    event_type_display = serializers.CharField(source='get_event_type_display', read_only=True)
    
    class Meta:
        model = AdministrativeEvent
        fields = [
            'id', 'patient', 'created_by', 'created_by_details',
            'event_type', 'event_type_display', 'description', 'metadata',
            'created_at'
        ]
        read_only_fields = ['id', 'created_by', 'created_at']
    
    def create(self, validated_data):
        validated_data['created_by'] = self.context['request'].user
        return super().create(validated_data)

