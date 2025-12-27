from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    HealthCheckView,
    UserProfileView,
    PatientListView,
    DoctorListView,
    AppointmentViewSet,
    PatientViewSet,
    ClinicalNoteViewSet,
    TreatmentPlanViewSet,
    PatientMediaViewSet
)

router = DefaultRouter()
router.register(r'appointments', AppointmentViewSet, basename='appointment')
router.register(r'patients', PatientViewSet, basename='patient')
router.register(r'clinical-notes', ClinicalNoteViewSet, basename='clinical-note')
router.register(r'treatment-plans', TreatmentPlanViewSet, basename='treatment-plan')
router.register(r'patient-media', PatientMediaViewSet, basename='patient-media')

urlpatterns = [
    path('health/', HealthCheckView.as_view(), name='health-check'),
    path('user/profile/', UserProfileView.as_view(), name='user-profile'),
    path('patients-list/', PatientListView.as_view(), name='patient-list'),
    path('doctors/', DoctorListView.as_view(), name='doctor-list'),
    path('', include(router.urls)),
]

