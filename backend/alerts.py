alerts_data = {
    "Sol": ["🚧 Elevator not working", "⚠️ Delay on Line 1"],
    "Quevedo": ["⚠️ Maintenance work ongoing", "🚧 Limited access to platform"],
    "Noviciado": ["⚠️ Escalator under repair"],
    "Tribunal": ["🚧 Elevator not working"],
    "Opera": ["🚧 Lines X and Y with delay"],
}

def get_alerts_for_stations(station_names):
    return {name: alerts_data.get(name.capitalize(), []) for name in station_names}
