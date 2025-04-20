from fastapi import FastAPI, Request, HTTPException
import uvicorn
from utils import DataManager
from station import MetroStation
import line
from fastapi.middleware.cors import CORSMiddleware
from alerts import get_alerts_for_stations
from navigation import find_route

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    DataManager.initialize_data()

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

@app.get("/station/{station_name}")
def get_station_details(station_name: str):
    """Get detailed information about a specific station"""
    station_name = station_name.capitalize()
    stations = DataManager.get_stations()
    
    matched_station = next(
        (s for s in stations.values() if s.name.lower() == station_name.lower()), None
    )

    if not matched_station:
        return {"error": "Station not found"}

    station = matched_station
    
    station = stations[station_name]
    return {
        "name": station.name,
        "coordinates": station.coordinates,
        "type": "metro" if isinstance(station, MetroStation) else "regular",
        "accessibility": station.accessibility,
        "lines": [{
            "name": line.name,
            "color": line.color
        } for line in station.lines]
    }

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

@app.post("/alerts")
async def get_alerts(request: Request):
    """
    Expects JSON like:
    { "stations": ["Sol", "Moncloa"] }
    Returns alerts for each station if any exist
    """
    data = await request.json()
    station_names = [name.capitalize() for name in data.get("stations", [])]
    return get_alerts_for_stations(station_names)

@app.get("/navigation/{start_station}/{end_station}")
def get_navigation_route(start_station: str, end_station: str):
    """
    Find the best route between two stations using Dijkstra's algorithm
    
    Parameters:
    - start_station: Name of the starting station
    - end_station: Name of the destination station
    
    Returns a route with path, number of stops, line changes, and journey segments
    """
    # Capitalize station names to match our data format
    # start_station = start_station.capitalize()
    # end_station = end_station.capitalize()
    
    # Get stations data
    stations = DataManager.get_stations()
    
    # Check if both stations exist
    if start_station not in stations:
        raise HTTPException(status_code=404, detail=f"Station '{start_station}' not found")
    
    if end_station not in stations:
        raise HTTPException(status_code=404, detail=f"Station '{end_station}' not found")
    
    # Find the route using Dijkstra's algorithm
    route = find_route(start_station, end_station, stations)
    
    return route

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)