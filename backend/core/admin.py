from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, Appointment, ClinicalNote, PatientMedia, AdministrativeEvent, TreatmentPlan

@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['username', 'email', 'role', 'first_name', 'last_name', 'is_staff']
    list_filter = ['role', 'is_staff', 'is_superuser', 'is_active']
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Additional Info', {'fields': ('role', 'phone')}),
        ('Patient Info', {'fields': (
            'date_of_birth', 'gender', 'address',
            'insurance_provider', 'insurance_policy_number', 'insurance_expiry',
            'emergency_contact_name', 'emergency_contact_phone', 'emergency_contact_relationship',
            'communication_preferences', 'behavioral_notes',
            'medical_alerts', 'current_diagnosis'
        )}),
    )
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ('Additional Info', {'fields': ('role', 'phone')}),
    )


@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = ['id', 'patient', 'doctor', 'appointment_date', 'start_time', 'end_time', 'status']
    list_filter = ['status', 'appointment_date', 'doctor']
    search_fields = ['patient__username', 'patient__first_name', 'doctor__username', 'doctor__first_name', 'notes']
    date_hierarchy = 'appointment_date'
    ordering = ['-appointment_date', '-start_time']


@admin.register(ClinicalNote)
class ClinicalNoteAdmin(admin.ModelAdmin):
    list_display = ['id', 'patient', 'author', 'appointment', 'is_finalized', 'created_at']
    list_filter = ['is_finalized', 'created_at', 'author']
    search_fields = ['patient__username', 'patient__first_name', 'diagnosis', 'subjective']
    date_hierarchy = 'created_at'
    ordering = ['-created_at']
    readonly_fields = ['version', 'created_at', 'updated_at']


@admin.register(PatientMedia)
class PatientMediaAdmin(admin.ModelAdmin):
    list_display = ['id', 'patient', 'media_type', 'title', 'uploaded_by', 'created_at']
    list_filter = ['media_type', 'created_at']
    search_fields = ['patient__username', 'patient__first_name', 'title']
    date_hierarchy = 'created_at'
    ordering = ['-created_at']


@admin.register(TreatmentPlan)
class TreatmentPlanAdmin(admin.ModelAdmin):
    list_display = ['id', 'patient', 'doctor', 'title', 'status', 'start_date', 'end_date']
    list_filter = ['status', 'start_date', 'doctor']
    search_fields = ['patient__username', 'patient__first_name', 'title', 'diagnosis']
    date_hierarchy = 'start_date'
    ordering = ['-created_at']


@admin.register(AdministrativeEvent)
class AdministrativeEventAdmin(admin.ModelAdmin):
    list_display = ['id', 'patient', 'event_type', 'created_by', 'created_at']
    list_filter = ['event_type', 'created_at']
    search_fields = ['patient__username', 'patient__first_name', 'description']
    date_hierarchy = 'created_at'
    ordering = ['-created_at']

