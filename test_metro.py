from citram_api.api.stops.stops import get_stops_by_zip_code

# Código postal que queremos consultar
zipcode = "28003"

# Obtener datos desde la función (devuelve un dict con claves 'stops' > 'Stop')
data = get_stops_by_zip_code(zipcode)

# Extraer la lista de paradas
all_stops = data.get("stops", {}).get("Stop", [])

# Filtrar solo paradas que sean de tipo "Metro" (codMode == '4')
# codMode valores comunes: 4 = Metro, 5 = Cercanías, 8 = Bus interurbano, etc.
metro_stations = [stop for stop in all_stops if stop.get("codMode") == "4"]

# Mostrar resultados
print(f"Estaciones de Metro en el código postal {zipcode}:\n")
for station in metro_stations:
    print(f"- {station['name']} (ID: {station['codStop']})")
