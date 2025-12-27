from django.db import models
from django.contrib.auth.models import AbstractUser
from django.core.validators import MinValueValidator, MaxValueValidator


class User(AbstractUser):
    """
    Custom User model with role-based access control
    """
    ROLE_CHOICES = [
        ('patient', 'Patient'),
        ('doctor', 'Doctor'),
        ('staff', 'Staff'),
    ]
    
    GENDER_CHOICES = [
        ('male', 'Male'),
        ('female', 'Female'),
        ('other', 'Other'),
    ]
    
    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default='patient',
        help_text='User role in the clinic system'
    )
    phone = models.CharField(max_length=20, blank=True, null=True)
    
    # Patient-specific fields (only applicable when role='patient')
    date_of_birth = models.DateField(blank=True, null=True, help_text='Date of birth')
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES, blank=True, null=True)
    address = models.TextField(blank=True, null=True, help_text='Patient address')
    
    # Insurance details
    insurance_provider = models.CharField(max_length=200, blank=True, null=True)
    insurance_policy_number = models.CharField(max_length=100, blank=True, null=True)
    insurance_expiry = models.DateField(blank=True, null=True)
    
    # Emergency contact
    emergency_contact_name = models.CharField(max_length=200, blank=True, null=True)
    emergency_contact_phone = models.CharField(max_length=20, blank=True, null=True)
    emergency_contact_relationship = models.CharField(max_length=100, blank=True, null=True)
    
    # Operational notes (Staff-accessible)
    communication_preferences = models.TextField(blank=True, null=True, help_text='Patient communication preferences')
    behavioral_notes = models.TextField(blank=True, null=True, help_text='Non-medical behavioral notes')
    
    # Medical alerts (Doctor-accessible)
    medical_alerts = models.TextField(blank=True, null=True, help_text='Medical alerts and precautions')
    current_diagnosis = models.TextField(blank=True, null=True, help_text='Current working diagnosis')
    
    class Meta:
        db_table = 'users'
        verbose_name = 'User'
        verbose_name_plural = 'Users'
    
    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"


class Appointment(models.Model):
    """
    Appointment model for scheduling patient visits
    """
    SOURCE_CHOICES = [
        ('online', 'Online'),
        ('offline', 'Offline'),
    ]
    
    STATUS_CHOICES = [
        ('scheduled', 'Scheduled'),
        ('checked_in', 'Checked In'),
        ('waiting', 'Waiting'),
        ('in_session', 'In Session'),
        ('completed', 'Completed'),
        ('no_show', 'No Show'),
        ('cancelled', 'Cancelled'),
    ]

    source = models.CharField(
        max_length=10,
        choices=SOURCE_CHOICES,
        default='offline',
        help_text='How the appointment was created (online by patient or offline by staff)'
    )
    patient = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='patient_appointments',
        limit_choices_to={'role': 'patient'},
        help_text='Patient for this appointment'
    )
    doctor = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='doctor_appointments',
        limit_choices_to={'role': 'doctor'},
        help_text='Doctor/therapist for this appointment'
    )
    appointment_date = models.DateField(
        help_text='Date of the appointment'
    )
    start_time = models.TimeField(
        help_text='Start time of the appointment'
    )
    end_time = models.TimeField(
        help_text='End time of the appointment'
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='scheduled',
        help_text='Current status of the appointment'
    )
    notes = models.TextField(
        blank=True,
        null=True,
        help_text='Additional notes for the appointment'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'appointments'
        verbose_name = 'Appointment'
        verbose_name_plural = 'Appointments'
        ordering = ['-appointment_date', '-start_time']

    def __str__(self):
        return f"{self.patient.username} with {self.doctor.username} on {self.appointment_date} at {self.start_time}"


class ClinicalNote(models.Model):
    """
    Clinical notes model for SOAP format documentation.
    Immutable after finalization (versioning support).
    """
    patient = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='clinical_notes',
        limit_choices_to={'role': 'patient'},
        help_text='Patient this note belongs to'
    )
    appointment = models.ForeignKey(
        'Appointment',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='clinical_notes',
        help_text='Related appointment (optional)'
    )
    author = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='authored_notes',
        limit_choices_to={'role': 'doctor'},
        help_text='Doctor who created this note'
    )
    
    # SOAP format fields
    subjective = models.TextField(blank=True, null=True, help_text='Patient reported symptoms and history')
    objective = models.TextField(blank=True, null=True, help_text='Clinical findings and measurements')
    assessment = models.TextField(blank=True, null=True, help_text='Clinical assessment and diagnosis')
    plan = models.TextField(blank=True, null=True, help_text='Treatment plan and next steps')
    
    # Additional clinical data
    diagnosis = models.TextField(blank=True, null=True, help_text='Working diagnosis')
    pain_scale = models.IntegerField(
        blank=True, null=True,
        validators=[MinValueValidator(0), MaxValueValidator(10)],
        help_text='Pain level 0-10'
    )
    rom_notes = models.TextField(blank=True, null=True, help_text='Range of Motion notes')
    strength_notes = models.TextField(blank=True, null=True, help_text='Strength assessment notes')
    exercise_prescription = models.TextField(blank=True, null=True, help_text='Prescribed exercises')
    progress_notes = models.TextField(blank=True, null=True, help_text='Progress evaluation')
    
    # Status flags
    is_finalized = models.BooleanField(default=False, help_text='If true, note cannot be edited')
    version = models.IntegerField(default=1, help_text='Version number for edit history')
    parent_note = models.ForeignKey(
        'self',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='revisions',
        help_text='Previous version of this note'
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'clinical_notes'
        verbose_name = 'Clinical Note'
        verbose_name_plural = 'Clinical Notes'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Note for {self.patient.username} by {self.author.username} on {self.created_at.date()}"


class PatientMedia(models.Model):
    """
    Media and document uploads for patients.
    Supports tagging and annotations.
    """
    MEDIA_TYPE_CHOICES = [
        ('xray', 'X-Ray'),
        ('mri', 'MRI'),
        ('ct_scan', 'CT Scan'),
        ('ultrasound', 'Ultrasound'),
        ('prescription', 'Prescription'),
        ('lab_result', 'Lab Result'),
        ('progress_photo', 'Progress Photo'),
        ('exercise_video', 'Exercise Video'),
        ('referral', 'Referral Document'),
        ('insurance', 'Insurance Document'),
        ('id_document', 'ID Document'),
        ('other', 'Other'),
    ]
    
    patient = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='media_files',
        limit_choices_to={'role': 'patient'},
        help_text='Patient this media belongs to'
    )
    appointment = models.ForeignKey(
        'Appointment',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='media_files',
        help_text='Related appointment (optional)'
    )
    clinical_note = models.ForeignKey(
        ClinicalNote,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='media_files',
        help_text='Related clinical note (optional)'
    )
    uploaded_by = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='uploaded_media',
        help_text='User who uploaded this media'
    )
    
    file = models.FileField(upload_to='patient_media/%Y/%m/', help_text='The uploaded file')
    media_type = models.CharField(
        max_length=20,
        choices=MEDIA_TYPE_CHOICES,
        default='other',
        help_text='Type of media'
    )
    title = models.CharField(max_length=200, blank=True, null=True, help_text='Title or description')
    tags = models.JSONField(default=list, blank=True, help_text='List of tags for the media')
    annotations = models.JSONField(default=dict, blank=True, help_text='Doctor annotations on the media')
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'patient_media'
        verbose_name = 'Patient Media'
        verbose_name_plural = 'Patient Media'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.get_media_type_display()} for {self.patient.username}"


class AdministrativeEvent(models.Model):
    """
    Administrative events for audit trail and timeline.
    Records non-clinical actions by staff.
    """
    EVENT_TYPE_CHOICES = [
        ('registration', 'Patient Registration'),
        ('profile_update', 'Profile Updated'),
        ('insurance_update', 'Insurance Updated'),
        ('no_show', 'No Show Recorded'),
        ('late_arrival', 'Late Arrival'),
        ('cancellation', 'Appointment Cancelled'),
        ('document_upload', 'Document Uploaded'),
        ('note_added', 'Operational Note Added'),
        ('other', 'Other'),
    ]
    
    patient = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='administrative_events',
        limit_choices_to={'role': 'patient'},
        help_text='Patient this event relates to'
    )
    created_by = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='created_events',
        help_text='Staff member who created this event'
    )
    
    event_type = models.CharField(
        max_length=30,
        choices=EVENT_TYPE_CHOICES,
        help_text='Type of administrative event'
    )
    description = models.TextField(help_text='Description of the event')
    metadata = models.JSONField(default=dict, blank=True, help_text='Additional event data')
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'administrative_events'
        verbose_name = 'Administrative Event'
        verbose_name_plural = 'Administrative Events'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.get_event_type_display()} for {self.patient.username}"


class TreatmentPlan(models.Model):
    """
    Treatment plan model for tracking patient goals and progress.
    """
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('completed', 'Completed'),
        ('suspended', 'Suspended'),
        ('cancelled', 'Cancelled'),
    ]
    
    patient = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='treatment_plans',
        limit_choices_to={'role': 'patient'},
        help_text='Patient this plan is for'
    )
    doctor = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='created_treatment_plans',
        limit_choices_to={'role': 'doctor'},
        help_text='Doctor who created the plan'
    )
    
    title = models.CharField(max_length=200, help_text='Title of the treatment plan')
    diagnosis = models.TextField(help_text='Diagnosis for this treatment plan')
    goals = models.TextField(help_text='Treatment goals')
    interventions = models.TextField(blank=True, null=True, help_text='Planned interventions')
    frequency = models.CharField(max_length=100, blank=True, null=True, help_text='Session frequency (e.g., 2x/week)')
    duration = models.CharField(max_length=100, blank=True, null=True, help_text='Planned duration (e.g., 6 weeks)')
    
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='active',
        help_text='Current status of the plan'
    )
    
    start_date = models.DateField(help_text='Plan start date')
    end_date = models.DateField(blank=True, null=True, help_text='Plan end date (optional)')
    discharge_summary = models.TextField(blank=True, null=True, help_text='Discharge summary when completed')
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'treatment_plans'
        verbose_name = 'Treatment Plan'
        verbose_name_plural = 'Treatment Plans'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.title} for {self.patient.username}"

