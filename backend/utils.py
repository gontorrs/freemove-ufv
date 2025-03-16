import json
import os
from station import Station, MetroStation
from line import Line

class DataManager:
    _stations = None
    _lines = None

    @staticmethod
    def initialize_data():
        """Load all data from files"""
        DataManager._stations = DataManager._load_stations()
        DataManager._lines = DataManager._load_lines(DataManager._stations)

    @staticmethod
    def _load_stations():
        """Load stations from JSON file"""
        file = "locations.json"
        stations = {}

        try:
            with open(file, "r") as f:
                data = json.load(f)
        except FileNotFoundError:
            print(f"Error: {file} not found")
            return stations

        # Create stations first
        for station_data in data["stations"]:
            name = station_data["name"]
            coordinates = (station_data["latitude"], station_data["longitude"])
            
            # Create appropriate station type
            if station_data.get("type") == "metro":
                stations[name] = MetroStation(name, coordinates)
            else:
                stations[name] = Station(name, coordinates)
            
            # Set common properties
            stations[name].accessibility = station_data.get("accessibility", False)


        return stations

    @staticmethod
    def _load_lines(station_registry):
        """Load metro lines from JSON file"""
        
        file = "lines.json"
        lines = []

        try:
            with open(file, "r") as f:
                lines_data = json.load(f)
        except FileNotFoundError:
            print(f"Error: {file} not found")
            return lines

        for line_data in lines_data:
            line = Line(line_data["name"], line_data.get("color", "#000000"))
            
            # Add stations in order
            for station_name in line_data["stations"]:
                station = station_registry.get(station_name)
                if station:
                    line.add_station(station)
                else:
                    print(f"Warning: Station {station_name} not found for line {line.name}")
            
            lines.append(line)
        
        return lines

    @staticmethod
    def get_stations():
        print(f"Getting stations: {DataManager._stations}")
        return DataManager._stations or {}

    @staticmethod
    def get_lines():
        return DataManager._lines or []

    @staticmethod
    def save_all_data():
        """Save current state to files"""
        DataManager._save_stations()
        DataManager._save_lines()

    @staticmethod
    def _save_stations():
        """Save stations to JSON file"""
        stations = DataManager.get_stations()
        data = {"stations": []}

        for name, station in stations.items():
            station_data = {
                "name": name,
                "type": "metro" if isinstance(station, MetroStation) else "regular",
                "latitude": station.coordinates[0],
                "longitude": station.coordinates[1],
                "accessibility": station.accessibility
            }
            data["stations"].append(station_data)

        with open("locations.json", "w") as f:
            json.dump(data, f, indent=2)

    @staticmethod
    def _save_lines():
        """Save lines to JSON file"""
        lines = DataManager.get_lines()
        data = []

        for line in lines:
            line_data = {
                "name": line.name,
                "color": line.color,
                "stations": [s.name for s in line.stations]
            }
            data.append(line_data)

        with open("lines.json", "w") as f:
            json.dump(data, f, indent=2)

    @staticmethod
    def get_stations_for_api(stations):
        """Format stations for API response"""
        # stations = DataManager.get_stations()
        # hola
        return [{
            "name": s.name,
            "coordinates": s.coordinates,
            "type": "metro" if isinstance(s, MetroStation) else "bus",
            "lines": [l.name for l in s.lines],
        } for s in stations.values()]