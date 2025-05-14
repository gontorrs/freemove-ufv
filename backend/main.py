from fastapi import FastAPI, Request, HTTPException
from contextlib import asynccontextmanager
import uvicorn
from utils import DataManager
from station import MetroStation
import line
from fastapi.middleware.cors import CORSMiddleware
from alerts import get_alerts_for_stations
from navigation import find_route
from citram_api.api.lines.lines import get_line_info
from citram_api.api.stops.stops import get_stops_by_zip_code, get_stop_times, get_nearest_stops
from alerts import add_alert, AlertInput
from alerts import get_preset_alerts
import json
from navigation import find_route, normalize
from fastapi.responses import JSONResponse

# Startup and shutdown events
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Get the external API to fetch stations required by zip codes
    print("Starting up...")
    # graph = DataManager.build_and_save_graph() # Build the graph and save it to a file to calculate routes over it
    # print(graph)
    # if graph:
    #     print("Graph built and saved successfully.")
    # else:
    #     print("Failed to build and save the graph.")

    get_stations_and_save() # Fetching and saving stations
    DataManager.initialize_data()  # Load the saved data into the environment

    yield
    
    # Code to run at shutdown
    print("Shutting down...")


app = FastAPI(lifespan=lifespan)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# This is deprecated, but kept for reference
# @app.on_event("startup")
# async def startup():
#     #get_stations_and_save()
#     DataManager.initialize_data()

@app.get("/")
def root():
    return {"message": "Madrid Metro Navigation System", "status": "operational with ssh and rasberry"}

@app.get("/stations")
def get_all_stations():
    """Get all stations in the system"""
    stations = DataManager.get_stations()
    return {
        "stations": DataManager.get_stations_for_api(stations)
    }

@app.get("/allstations")
def get_all_stations_coord():
    """Get all stations in the system"""
    with open("station_coordinates.json", "r", encoding="utf-8") as f:
        data = json.load(f)
    return JSONResponse(content=data)

@app.get("/station/{station_name}")
def get_station_details(station_name: str):
    """Get detailed information about a specific station"""
    station_name = station_name.capitalize()
    stations = DataManager.get_stations()
    
    if not stations or station_name not in stations:
        return {"error": "Station not found"}
    
    station = stations[station_name]
    return {
        "name": station.name,
        "coordinates": station.coordinates,
        "type": "metro" if isinstance(station, MetroStation) else "regular",
        "accessibility": station.accessibility,
        "lines": [{
            "name": line.name,
            "color": line.color
        } for line in station.lines],
        "times": getattr(station, "times", [])
    }

@app.get("/linesJSON")
def get_all_line_JSON():
    """Return the original lines.json content as-is"""
    with open("lines.json", "r", encoding="utf-8") as f:
        data = json.load(f)
    return JSONResponse(content=data)

@app.get("/lines")
def get_all_lines():
    """Get list of all metro lines"""
    lines = DataManager.get_lines()
    return {
        "lines": [{
            "name": line.name,
            "color": line.color,
            "stations": len(line.stations)
        } for line in lines]
    }

@app.get("/lines/{line_name}")
def get_line_details(line_name: str):
    """Get detailed information about a specific line"""
    line_name = line_name.title()
    lines = DataManager.get_lines()
    
    for line in lines:
        if line.name == line_name:
            return {
                "name": line.name,
                "color": line.color,
                "stations": [{
                    "name": station.name,
                    "position": index+1
                } for index, station in enumerate(line.stations)]
            }
    
    return {"error": "Line not found"}

def get_uniqueStops_zipcode(zip_codes):
    seen_codstops = set()
    unique_stops = []
    print(f"Fetching stops for zip codes: {zip_codes}")

    for zip_code in zip_codes:
        data = get_stops_by_zip_code(zip_code)
        stops = data.get("stops", {}).get("Stop", [])
        for stop in stops:
            cod_stop = stop.get("codStop")
            if cod_stop not in seen_codstops:
                unique_stops.append(stop)
                seen_codstops.add(cod_stop)

    return {
        "stops": {
            "Stop": unique_stops
        }
    }


@app.get("/station_files")
def get_stations_and_save(): # 28013 is for testing new stations 
    """Get all stations and save them to stations.json file """
    print(f"Getting stations")
    # zip_codes = ["28003", "28007", "28015", "28043"]
    zip_codes = ["28003"]
    # zip_codes = ["28003", "28015", "28010", "28006", "28020", "29039", "28036", "28004"]
    print(f"Fetching stops for zip code: {zip_codes}")

    data = get_uniqueStops_zipcode(zip_codes)

    all_stops = data.get("stops", {}).get("Stop", [])

    stations = {}

    for stop in all_stops:
        if stop.get("codMode") != "4": # 4 is for only metro stops
            continue

        cod_stop = stop["codStop"]
        stop_type = stop["stopType"]
        name = stop["name"]
        coordinates = stop["coordinates"]
        accessibility = stop.get("access", 0)

        lines = stop["codLines"]["Line"]
        if not isinstance(lines, list):
            lines = [lines]

        parsed_lines = []
        parsed_times = []

        for cod_line in lines:
            try:
                line_info = get_line_info(cod_line)

                if not line_info or "lines" not in line_info:
                    print(f"❌ No se pudo obtener información de línea: {cod_line}")
                    continue

                color = line_info.get("lines", {}).get("LineInformation", {}).get("color", "unknown")
                short_name = cod_line.split("__")[1]

                parsed_lines.append({
                    "name": short_name,
                    "color": color
                })

                # Intentar obtener tiempos
                itineraries = line_info.get("lines", {}).get("LineInformation", {}).get("itinerary", {}).get("Itinerary", [])
                if not itineraries:
                    continue

                cod_itinerary = itineraries[0]["codItinerary"]
                times_data = get_stop_times(cod_stop, stop_type, cod_itinerary)
                times = times_data.get("stopTimes", {}).get("times", {}).get("Time", [])

                for t in times:
                    parsed_times.append({
                        "destination": t["destination"],
                        "line": t["line"]["shortDescription"],
                        "time": t["time"]
                    })

            except Exception as e:
                print(f"⚠️ Error procesando línea {cod_line} en parada {cod_stop}: {e}")
                continue


        stations[name.capitalize()] = {
            "codStop": cod_stop,
            "coordinates": [coordinates["latitude"], coordinates["longitude"]],
            "accessibility": accessibility,
            "lines": parsed_lines,
            "times": parsed_times
        }

    with open("stations.json", "w", encoding="utf-8") as f:
        json.dump(stations, f, ensure_ascii=False, indent=4)

    return {"message": f"{len(stations)} stations with times saved successfully."}


@app.get("/alerts/presets")
def get_presets():
    return get_preset_alerts()



@app.post("/alerts")
async def get_alerts_for_given_stations(request: Request):
    body = await request.json()
    station_names = body.get("stations", [])
    return get_alerts_for_stations(station_names)



@app.post("/alerts/report")
def report_alert(alert: AlertInput):
    return add_alert(alert)


@app.get("/navigation/{start_station}/{end_station}")
def get_route(start_station: str, end_station: str):
    """
    Find the best route between two stations using the navigation module.
    """
    start_station = normalize(start_station)
    end_station = normalize(end_station)

    print(f"Finding route from '{start_station}' to '{end_station}'...")

    route = find_route(start_station, end_station)

    if "error" in route:
        raise HTTPException(status_code=404, detail=route["error"])
    
    try:
        with open("stations.json", "r", encoding="utf-8") as f:
            available_stations = json.load(f)
        available_station_names = set(normalize(name) for name in available_stations.keys())

        missing_stations = [station for station in route["path"] if normalize(station) not in available_station_names]

        route["out_of_range"] = bool(missing_stations)
        route["missing_stations"] = missing_stations
    except Exception as e:
        print(f"⚠️ Error al validar estaciones fuera de rango: {e}")
        route["out_of_range"] = False
        route["missing_stations"] = []

    print(f"Found route with {route['total_stops']} stops and {route['total_line_changes']} line changes")
    return route

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)