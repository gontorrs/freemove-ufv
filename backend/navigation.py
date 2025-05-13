import heapq
import json
from typing import Dict, List, Tuple, Set, Optional
from station import Station
import requests
import time
import os
import unicodedata

def normalize(text):
    text = unicodedata.normalize('NFD', text)
    text = ''.join(c for c in text if unicodedata.category(c) != 'Mn')
    return text.upper()

def load_lines_data():
    try:
        with open("lines.json", "r", encoding="utf-8") as file:
            return json.load(file)
    except Exception as e:
        print(f"Error loading lines.json: {str(e)}")
        return []

def build_graph_from_lines_json() -> Dict[str, Dict[str, float]]:
    graph = {}
    lines_data = load_lines_data()

    for line in lines_data:
        line_stations = line.get("stations", [])

        for station in line_stations:
            station_norm = normalize(station)
            if station_norm not in graph:
                graph[station_norm] = {}

        for i in range(len(line_stations) - 1):
            curr_station = normalize(line_stations[i])
            next_station = normalize(line_stations[i + 1])
            graph[curr_station][next_station] = 1.0
            graph[next_station][curr_station] = 1.0

    return graph

def build_graph(stations: Dict[str, Station]) -> Dict[str, Dict[str, float]]:
    try:
        graph = {}
        for name in stations:
            graph[name] = {}

        for name, station in stations.items():
            for line in station.lines:
                adjacent = line.get_adjacent_stations(station)
                if adjacent:
                    if adjacent["previous"]:
                        prev_name = adjacent["previous"].name
                        graph[name][prev_name] = 1.0
                    if adjacent["next"]:
                        next_name = adjacent["next"].name
                        graph[name][next_name] = 1.0

        has_connections = any(len(connections) > 0 for connections in graph.values())
        if has_connections:
            return graph

        print("No connections found in station objects, falling back to lines.json")
        return build_graph_from_lines_json()

    except Exception as e:
        print(f"Error building graph from station objects: {str(e)}")
        print("Falling back to lines.json")
        return build_graph_from_lines_json()

def get_line_for_connection(station1: str, station2: str) -> Tuple[str, str]:
    station1 = normalize(station1)
    station2 = normalize(station2)
    lines_data = load_lines_data()

    for line in lines_data:
        stations = line.get("stations", [])
        normalized_stations = [normalize(s) for s in stations]

        if station1 in normalized_stations and station2 in normalized_stations:
            idx1 = normalized_stations.index(station1)
            idx2 = normalized_stations.index(station2)
            if abs(idx1 - idx2) == 1:
                return line["name"], line.get("color", "#CCCCCC")

    return "Unknown", "#CCCCCC"

def dijkstra(graph: Dict[str, Dict[str, float]], start: str, end: str) -> Tuple[List[str], float, Dict[str, str]]:
    distances = {node: float('inf') for node in graph}
    distances[start] = 0
    predecessors = {}
    queue = [(0, start)]
    visited = set()

    while queue:
        current_distance, current = heapq.heappop(queue)
        if current in visited or current_distance > distances[current]:
            continue
        if current == end:
            break
        visited.add(current)
        for neighbor, weight in graph.get(current, {}).items():
            distance = current_distance + weight
            if distance < distances[neighbor]:
                distances[neighbor] = distance
                predecessors[neighbor] = current
                heapq.heappush(queue, (distance, neighbor))

    path = []
    current = end
    while current:
        path.append(current)
        current = predecessors.get(current)
    path.reverse()

    if not path or path[0] != start:
        return [], float('inf'), {}

    return path, distances[end], predecessors

def identify_line_changes(path: List[str]) -> List[Dict]:
    if not path or len(path) < 2:
        return []

    segments = []
    current_segment = {"stations": [path[0]]}

    for i in range(1, len(path)):
        prev_station = path[i-1]
        current_station = path[i]
        line_name, line_color = get_line_for_connection(prev_station, current_station)

        if i == 1:
            current_segment["line"] = line_name
            current_segment["line_color"] = line_color
            current_segment["from_station"] = path[0]
        elif current_segment["line"] != line_name:
            current_segment["to_station"] = prev_station
            current_segment["stops"] = len(current_segment["stations"]) - 1
            segments.append(current_segment)
            current_segment = {
                "line": line_name,
                "line_color": line_color,
                "from_station": prev_station,
                "stations": [prev_station]
            }

        current_segment["stations"].append(current_station)

    current_segment["to_station"] = path[-1]
    current_segment["stops"] = len(current_segment["stations"]) - 1
    segments.append(current_segment)

    return segments

def find_route(start_station: str, end_station: str, stations: Dict[str, Station] = None) -> Dict:
    start_station = normalize(start_station)
    end_station = normalize(end_station)
    graph = build_graph_from_lines_json()

    if start_station not in graph:
        return {
            "error": f"Start station '{start_station}' not found in the metro network.",
            "path": [],
            "total_stops": 0,
            "segments": []
        }

    if end_station not in graph:
        return {
            "error": f"Destination station '{end_station}' not found in the metro network.",
            "path": [],
            "total_stops": 0,
            "segments": []
        }

    path, total_stops, _ = dijkstra(graph, start_station, end_station)

    if not path or total_stops == float('inf'):
        return {
            "error": "No route found between the specified stations.",
            "path": [],
            "total_stops": 0,
            "segments": []
        }

    segments = identify_line_changes(path)
    station_coords = {}

    if stations:
        for station_name in path:
            if station_name in stations and hasattr(stations[station_name], 'coordinates'):
                coords = stations[station_name].coordinates
                if coords and len(coords) == 2:
                    station_coords[station_name] = {"lat": coords[0], "lng": coords[1]}

    missing_stations = [s for s in path if s not in station_coords]
    if missing_stations:
        for station_name in missing_stations:
            search_query = f"Station {station_name} Madrid"
            url = "https://nominatim.openstreetmap.org/search"
            params = {"q": search_query, "format": "json", "limit": 1}
            headers = {"User-Agent": "FreeMoveApp/1.0 (navigation_module)"}
            try:
                response = requests.get(url, params=params, headers=headers)
                data = response.json()
                if data:
                    station_coords[station_name] = {
                        "lat": float(data[0]["lat"]),
                        "lng": float(data[0]["lon"])
                    }
                else:
                    print(f"No coordinates found for {station_name}")
                    station_coords[station_name] = {"lat": 0, "lng": 0}
                time.sleep(0.3)
            except Exception as e:
                print(f"Error getting coordinates for {station_name}: {str(e)}")
                station_coords[station_name] = {"lat": 0, "lng": 0}

    for segment in segments:
        segment_stations = segment["stations"]
        segment["station_coordinates"] = [station_coords.get(s, {"lat": 0, "lng": 0}) for s in segment_stations]

    return {
        "path": path,
        "total_stops": int(total_stops),
        "total_line_changes": len(segments) - 1,
        "segments": segments,
        "coordinates": station_coords
    }

def search_stations_by_name(name):
    name = normalize(name)
    found_stations = set()
    for line in load_lines_data():
        for station in line.get("stations", []):
            if name in normalize(station):
                found_stations.add(station)
    return sorted(found_stations)