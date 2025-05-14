from pydantic import BaseModel
from collections import defaultdict

# Diccionario para contar votos por alerta por estación
alert_votes = defaultdict(lambda: defaultdict(int))
confirmed_alerts = defaultdict(list)

PRESET_ALERTS = [
    "Elevator not working",
    "Train not stopping at this station",
    "Mechanical escalator not working",
    "Limited access to platform",
]

class AlertInput(BaseModel):
    station: str
    alert: str  # texto de alerta o etiqueta predeterminada

def get_alerts_for_stations(station_names):
    return {name: confirmed_alerts.get(name.capitalize(), []) for name in station_names}

def add_alert(alert_input: AlertInput):
    station = alert_input.station.capitalize()
    alert_text = alert_input.alert.strip()

    # Si es texto personalizado, lo añadimos directamente
    if alert_text not in PRESET_ALERTS:
        if alert_text not in confirmed_alerts[station]:
            confirmed_alerts[station].append(alert_text)
        return {
            "success": True,
            "votes": "custom",
            "confirmed": True
        }

    # Confirmar alerta predefinida directamente con un solo clic
    if alert_text not in confirmed_alerts[station]:
        confirmed_alerts[station].append(alert_text)

    return {
        "success": True,
        "votes": 1,
        "confirmed": True
    }



def remove_alerts(station: str):
    station = station.capitalize()
    if station in confirmed_alerts:
        confirmed_alerts[station].clear()
        return {"success": True}
    return {"success": False}

def get_preset_alerts():
    return PRESET_ALERTS
