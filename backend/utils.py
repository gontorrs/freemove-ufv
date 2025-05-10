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
