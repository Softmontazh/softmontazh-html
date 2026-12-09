from django.urls import path

from . import views

urlpatterns = [
    path("certificates.html", views.page, name="certificates"),
    path("certificates", views.page),
]
