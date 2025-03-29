alerts_data = {
    "Sol": ["🚧 Elevator not working", "⚠️ Delay on Line 1"],
    "Moncloa": ["⚠️ Maintenance work ongoing"],
    "Alonso Martínez": ["🚫 Temporary closure due to incident"],
}

def get_alerts_for_stations(station_names):
    return {name: alerts_data.get(name, []) for name in station_names}
