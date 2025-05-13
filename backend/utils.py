import json
import os
from station import Station, MetroStation
from line import Line
from navigation import build_graph
from citram_api.api.stops.stops import get_nearest_stops
from citram_api.api.lines.lines import get_line_info
import time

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
        """Load stations from stations.json"""
        file = "stations.json"
        stations = {}

        try:
            with open(file, "r", encoding="utf-8") as f:
                data = json.load(f)
        except FileNotFoundError:
            print(f"Error: {file} not found")
            return stations

        for name, station_data in data.items():
            coordinates = tuple(station_data["coordinates"])
            accessibility = station_data.get("accessibility", 0)
            times = station_data.get("times", [])

            # Creamos la estación como MetroStation por defecto
            station = MetroStation(name, coordinates)
            station.accessibility = accessibility
            station.times = times  # ← Añadimos los tiempos como atributo

            # Cargamos las líneas
            for line_data in station_data.get("lines", []):
                line = Line(line_data["name"], line_data.get("color", "#000000"))
                station.lines.append(line)

            stations[name] = station

        return stations

    @staticmethod
    def _load_lines(station_registry):
        """Construye líneas a partir de las estaciones"""
        lines_dict = {}

        for station in station_registry.values():
            for line in station.lines:
                if line.name not in lines_dict:
                    lines_dict[line.name] = Line(line.name, line.color)
                lines_dict[line.name].add_station(station)

        return list(lines_dict.values())

    @staticmethod
    def get_stations():
        return DataManager._stations or {}

    @staticmethod
    def get_lines():
        return DataManager._lines or []
    
    @staticmethod
    def get_stations_for_api(stations):
        """Formato para el endpoint /stations"""
        return [{
            "name": s.name,
            "coordinates": s.coordinates,
            "type": "metro",  # todo lo que viene es de metro
            "lines": [l.name for l in s.lines],
            "times": getattr(s, "times", [])
        } for s in stations.values()]


    @staticmethod
    def build_and_save_graph():
        """
        Fetches all Madrid metro stations using a single central search point,
        builds a graph using the build_graph function, and saves it to graph.json
        """

        
        print("Starting collection of Madrid metro stations...")
        start_time = time.time()
        [40.4283, -3.7070]
        # Single central point in Madrid with large radius
        central_point = {"lat": 40.4283, "lng": -3.7070}  # Puerta del Sol
        distance = 10000  # Large enough to capture all metro stations
        
        try:
            # Get stations
            data = get_nearest_stops(central_point["lat"], central_point["lng"], distance)
            print(data)
            
            if not data or "stops" not in data:
                print("Failed to retrieve stations data")
                return False
                
            stops = data.get("stops", {}).get("Stop", [])
            
            # Filter for metro stops only
            metro_stops = [stop for stop in stops if stop.get("codMode") == "4"]
            print(f"Found {len(metro_stops)} metro stations")
            
            # Create station objects
            stations = {}
            lines = {}
            
            # First pass: create station objects and line objects
            for stop in metro_stops:
                name = stop["name"].capitalize()
                coordinates = [stop["coordinates"]["latitude"], stop["coordinates"]["longitude"]]
                
                # Create station object
                station = MetroStation(name, coordinates)
                stations[name] = station
                
                # Process station lines
                stop_lines = stop["codLines"]["Line"]
                if not isinstance(stop_lines, list):
                    stop_lines = [stop_lines]
                
                for cod_line in stop_lines:
                    try:
                        line_info = get_line_info(cod_line)
                        if not line_info or "lines" not in line_info:
                            continue
                        
                        short_name = cod_line.split("__")[1]
                        color = line_info.get("lines", {}).get("LineInformation", {}).get("color", "#CCCCCC")
                        
                        # Create or get line object
                        if short_name not in lines:
                            lines[short_name] = Line(short_name, color)
                        
                        # Link station to line and vice versa
                        station.add_line(lines[short_name])
                        lines[short_name].add_station(station)
                        
                    except Exception as e:
                        print(f"Error processing line {cod_line} for station {name}: {e}")
            
            # Second pass: set adjacency in lines to properly connect stations
            for line_name, line in lines.items():
                line.set_station_connections()
            
            # Build the graph using the existing build_graph function
            from navigation import build_graph
            graph = build_graph(stations)
            
            # Create station data for JSON serialization
            stations_data = {}
            for name, station in stations.items():
                stations_data[name] = {
                    "name": name,
                    "coordinates": station.coordinates,
                    "lines": [{"name": line.name, "color": line.color} for line in station.lines]
                }
            
            # Save to graph.json
            result = {
                "stations": stations_data,
                "graph": graph
            }
            
            with open("graph.json", "w", encoding="utf-8") as f:
                json.dump(result, f, ensure_ascii=False, indent=4)
            
            end_time = time.time()
            print(f"Graph built successfully with {len(stations)} stations and saved to graph.json")
            print(f"Total processing time: {end_time - start_time:.2f} seconds")
            
            return True
            
        except Exception as e:
            print(f"Error building graph: {str(e)}")
            return False