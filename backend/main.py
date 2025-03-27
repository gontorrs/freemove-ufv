from fastapi import FastAPI
import uvicorn
from fastapi.middleware.cors import CORSMiddleware
from citram_api.api.lines.lines import get_line_info
from citram_api.api.stops.stops import get_stops_by_zip_code, get_stop_times

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"message": "Madrid Metro Navigation System", "status": "operational with ssh and rasberry"}

@app.get("/stations")
def get_stations():
    data = get_stops_by_zip_code("28003")
    all_stops = data.get("stops", {}).get("Stop", [])

    stations = []

    for stop in all_stops:
        if stop.get("codMode") != "4":
            continue

        cod_stop = stop["codStop"]
        stop_type = stop["stopType"]
        name = stop["name"]
        coordinates = stop["coordinates"]

        lines = stop["codLines"]["Line"]
        if not isinstance(lines, list):
            lines = [lines]
        cod_line = lines[0]

        #Obtenemos el itinerario de las lienaa y para hallar el tiempo que se necesita el codigo de la parada y el codigo de la linea.
        line_info = get_line_info(cod_line)
        itineraries = line_info.get("lines", {}).get("LineInformation", {}).get("itinerary", {}).get("Itinerary", [])
        if not itineraries:
            continue

        cod_itinerary = itineraries[0]["codItinerary"]
        times_data = get_stop_times(cod_stop, stop_type, cod_itinerary)
        times = times_data.get("stopTimes", {}).get("times", {}).get("Time", [])

        parsed_times = [
            {
                "destination": t["destination"],
                "line": t["line"]["shortDescription"],
                "time": t["time"]
            }
            for t in times
        ]

        stations.append({
            "codStop": cod_stop,
            "name": name,
            "coordinates": [coordinates["latitude"], coordinates["longitude"]],
            "lines": [line.split("__")[1] for line in lines],
            "times": parsed_times
        })
    return {"stations": stations}




if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)