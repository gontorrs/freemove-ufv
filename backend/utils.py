import json
from station import MetroStation as metro
import os


@staticmethod
def get_stations(): # this function reads the locations.json file and returns the data
    stations = []
    data = None
    file = "locations.json"

    try:
        with open(file, "r") as f:
            data = json.load(f)
            print(f"File {file} loaded successfully")
    except FileNotFoundError:
        print(f"File not found: {file}")
        print(os.getcwd())
        print(os.listdir())
        return

    # First pass: Create all the station objects without connections
    stations = {}
    for station_data in data["stations"]:
        name = station_data["name"]
        coordinates = (station_data["latitude"], station_data["longitude"])
        metro_lines = station_data["metro_lines"]
        
        # Create a new MetroStation object
        stations[name] = metro(name, coordinates, [], metro_lines)

    # Second pass: Add the connections between stations
    for station_data in data["stations"]:
        current_station = stations[station_data["name"]]
        for connection_name in station_data["connections"]:
            if connection_name in stations and connection_name != current_station.name:
                connected_station = stations[connection_name]
                current_station.add_connection(connected_station)
    
    
    return stations


@staticmethod
def save_stations_to_json(stations: dict[str, metro], file_path: str="locations.json") -> None:
    """Save station objects to a JSON file."""
    # Convert stations to dictionaries
    station_dicts = []
    for name, station in stations.items():
        station_dicts.append(station.to_dict())
    
    # Write to JSON file
    with open(file_path, 'w') as file:
        json.dump({"stations": station_dicts}, file, indent=2)


@staticmethod
def stations_to_json_dict(stations: dict[str, metro]) -> dict[str, any]:
    """Convert station objects to a dictionary ready for JSON serialization."""
    station_dicts = []
    for name, station in stations.items():
        station_dicts.append(station.to_dict())
    
    return {"stations": station_dicts}

# For FastAPI or other frameworks, use the following approach
def get_stations_for_api(stations: dict[str, metro]) -> dict[str, any]:
    """Convert stations to a format suitable for API responses."""
    return stations_to_json_dict(stations)