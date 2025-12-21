from django.urls import path
from . import views, api

urlpatterns = [
    path("api/", api.Dlist, name="json"),
    path("api/post/", api.Dhtviews.as_view(), name="json"),
    path("latest/", views.latest_json, name="latest"),
    path("latest_json/", views.latest_json, name="latest_json"),
    path("status/", views.status_json, name="status"),
    path("graph-temp/", views.graph_temperature, name="graph_temp"),
    path("graph-hum/", views.graph_humidity, name="graph_hum"),
    path("incidents/", views.incidents_archive, name="incidents_archive"),
    path("", views.dashboard, name="dashboard"),
]