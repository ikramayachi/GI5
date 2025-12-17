# views.py
from django.shortcuts import render
from django.http import JsonResponse
from .models import Dht11


def dashboard(request):
    """Rend la page principale du dashboard."""
    return render(request, "dashboard.html")


def graph_temperature(request):
    """Affiche la page contenant le graphe de température."""
    return render(request, "graph_temp.html")


def graph_humidity(request):
    """Affiche la page contenant le graphe d'humidité."""
    return render(request, "graph_hum.html")


def latest_json(request):
    """Fournit la dernière mesure pour l'actualisation rapide."""
    last = (
        Dht11.objects.order_by("-dt")
        .values("temp", "hum", "dt")
        .first()
    )
    if not last:
        return JsonResponse({"detail": "no data"}, status=404)
    return JsonResponse(
        {
            "temperature": last["temp"],
            "humidity": last["hum"],
            "timestamp": last["dt"].isoformat(),
        }
    )


def incidents_archive(request):
    """
    Page d'archives des incidents.

    Pour rester simple, on affiche les 100 dernières mesures avec un
    indicateur "Incident" si la température sort de la plage normale.
    """
    seuil_min = 17.0
    seuil_max = 40.0
    mesures = Dht11.objects.order_by("-dt")[:100]
    context = {
        "mesures": mesures,
        "seuil_min": seuil_min,
        "seuil_max": seuil_max,
    }
    return render(request, "incidents.html", context)