from django.shortcuts import render

from .models import Certificate


def page(request):
    resp = render(request, "certs/page.html", {"certs": Certificate.objects.published()})
    resp["Cache-Control"] = "no-cache"
    return resp
