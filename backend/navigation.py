import heapq
import json
from typing import Dict, List, Tuple, Set, Optional
from station import Station
import requests
import time
import os
import unicodedata
from functools import lru_cache

def normalize(text):
    text = unicodedata.normalize('NFD', text)
    text = ''.join(c for c in text if unicodedata.category(c) != 'Mn')
    return text.upper()

def get_normalized_lookup():
    """
    Devuelve un dict { 'BAMBU': 'Bambú', ... } para todas las estaciones
    """
    lookup = {}
    for line in load_lines_data():
        for s in line.get("stations", []):
            lookup[normalize(s)] = s
    return lookup

def load_lines_data():
    try:
        with open("lines.json", "r", encoding="utf-8") as file:
            return json.load(file)
    except Exception as e:
        print(f"Error loading lines.json: {str(e)}")
        return []

def get_station_coordinates(station_name: str) -> Tuple[float, float]:
    """
    Get coordinates for a station using Nominatim OpenStreetMap API
    Returns tuple of (latitude, longitude)
    """
    # Add "Metro" to station name for better results
    search_query = f"Station+{station_name}+Madrid"
    
    # Setup request params
    url = "https://nominatim.openstreetmap.org/search"
    params = {
        "q": search_query,
        "format": "json",
        "limit": 1
    }
    headers = {
        "User-Agent": "FreeMoveApp/1.0 (navigation_module)"
    }
    
    try:
        response = requests.get(url, params=params, headers=headers)
        data = response.json()
        
        if data and "lat" in data[0] and "lon" in data[0]:
            # Return coordinates as floats
            print(f"Coordinates for {station_name}: {data[0]['lat']}, {data[0]['lon']}") 
            return float(data[0]["lat"]), float(data[0]["lon"])
        else:
            print(f"No coordinates found for {station_name}")
            return (1, 1) 
            
    except Exception as e:
        print(f"Error getting coordinates for {station_name}: {str(e)}")
        return None

def calculate_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculate Euclidean distance between two points given by latitude/longitude
    For efficiency in relative comparisons, we use a simple Euclidean distance
    """
    # Simple Euclidean distance between two points - adequate for metro stations in same city
    # Values are scaled to make distances more meaningful
    scale_factor = 10000  # Adjusts the magnitude of distance weights
    dx = (lon2 - lon1) * scale_factor
    dy = (lat2 - lat1) * scale_factor
    return ((dx * dx) + (dy * dy)) ** 0.5

def build_graph_from_lines_json() -> Dict[str, Dict[str, float]]:
    """
    Build a graph representation of the metro network from lines.json
    Uses geographic coordinates to calculate edge weights.
    
    Tries to load from cached files first for better performance.
    Properly handles circular lines (like Line 6 and Line 12).
    """
    graph_cache_path = "graph_cache.json"
    coords_cache_path = "station_coordinates.json"
    
    # Try to load graph from cache first
    try:
        print("Attempting to load graph and coordinates from cache...")
        
        # Load coordinates
        with open(coords_cache_path, "r", encoding="utf-8") as f:
            station_coords = json.load(f)
        
        # Load graph
        with open(graph_cache_path, "r", encoding="utf-8") as f:
            graph = json.load(f)
            
        print(f"✓ Successfully loaded cached graph with {len(graph)} stations and {len(station_coords)} coordinates")
        return graph, station_coords
        
    except (FileNotFoundError, json.JSONDecodeError) as e:
        print(f"Cache not available or invalid: {str(e)}")
        print("Building graph from scratch...")
    
    # If we're here, we need to build the graph
    graph = {}
    
    # First try to load any existing coordinates to avoid unnecessary API calls
    try:
        with open(coords_cache_path, "r", encoding="utf-8") as f:
            station_coords = json.load(f)
            print(f"Loaded {len(station_coords)} existing station coordinates")
    except (FileNotFoundError, json.JSONDecodeError):
        station_coords = {}
        print("No existing coordinates found, will fetch all coordinates")
    
    # Load line definitions from file
    lines_data = load_lines_data()
    
    # First collect all unique stations so we can efficiently process coordinates
    all_stations = set()
    for line in lines_data:
        line_stations = line.get("stations", [])
        all_stations.update(line_stations)
    
    print(f"Found {len(all_stations)} unique stations across all lines")
    
    # Get missing coordinates
    missing_stations = [s for s in all_stations if s not in station_coords]
    if missing_stations:
        print(f"Need to fetch coordinates for {len(missing_stations)} stations")
        
        for i, station in enumerate(missing_stations):
            coords = get_station_coordinates(station)
            if coords:
                station_coords[station] = coords
                if (i + 1) % 10 == 0:
                    print(f"Processed {i+1}/{len(missing_stations)} stations...")
                time.sleep(0.01)  # Be nice to the API
            else:
                # Default coordinates in central Madrid if not found
                station_coords[station] = (40.4168, -3.7038)
                print(f"Using default coordinates for {station}")
    
    # Now build the graph
    print("Building graph with connections...")
    for line in lines_data:
        line_stations = line.get("stations", [])
        line_name = line.get("name", "")
        
        # Initialize graph entries for all stations
        for station in line_stations:
            if station not in graph:
                graph[station] = {}
        
        # Check if this is a circular line (Line 6 or Line 12)
        is_circular = line_name in ["Line 6", "Line 12"]
        
        # Add connections between consecutive stations
        for i in range(len(line_stations)):
            curr_station = line_stations[i]
            
            # For regular lines, stop before the last station
            # For circular lines, also connect the last station back to the first
            if i < len(line_stations) - 1:
                next_station = line_stations[i + 1]
            elif is_circular:
                # Connect last station back to first for circular lines
                next_station = line_stations[0]
            else:
                # Skip for non-circular lines when at last station
                continue
                
            # Get coordinates for both stations
            curr_lat, curr_lon = station_coords.get(curr_station, (40.4168, -3.7038))
            next_lat, next_lon = station_coords.get(next_station, (40.4168, -3.7038))
            
            # Calculate Euclidean distance
            distance = calculate_distance(curr_lat, curr_lon, next_lat, next_lon)
            
            # Ensure minimum distance to prevent zero-weight edges
            if distance < 0.1:
                distance = 0.1
                
            # Add bidirectional connections with calculated weight
            graph[curr_station][next_station] = distance
            graph[next_station][curr_station] = distance
    
    # Save both the coordinates and graph for future use
    print("Saving coordinates and graph to cache files...")
    
    with open(coords_cache_path, "w", encoding="utf-8") as f:
        json.dump(station_coords, f, ensure_ascii=False, indent=4)
    
    with open(graph_cache_path, "w", encoding="utf-8") as f:
        json.dump(graph, f, ensure_ascii=False, indent=4)
    
    print(f"✓ Graph building complete with {len(graph)} stations and {len(station_coords)} coordinates")
    
    return graph, station_coords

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
    """
    Determine which metro line connects two adjacent stations
    Handles circular lines by checking if stations are at the beginning and end
    """
    station1 = normalize(station1)
    station2 = normalize(station2)
    lines_data = load_lines_data()

    for line in lines_data:
        line_name = line.get("name", "")
        stations = line.get("stations", [])
        normalized_stations = [normalize(s) for s in stations]
        
        # Skip empty lines
        if not normalized_stations:
            continue

        if station1 in normalized_stations and station2 in normalized_stations:
            idx1 = normalized_stations.index(station1)
            idx2 = normalized_stations.index(station2)
            
            # Check if consecutive in the list
            if abs(idx1 - idx2) == 1:
                return line_name, line.get("color", "#CCCCCC")
            
            # Check for circular line connection (first-last)
            is_circular = line_name in ["Line 6", "Line 12"]
            if is_circular:
                # Check if one station is at the start and the other at the end
                if (idx1 == 0 and idx2 == len(normalized_stations) - 1) or \
                   (idx2 == 0 and idx1 == len(normalized_stations) - 1):
                    return line_name, line.get("color", "#CCCCCC")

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
    """
    Find the best route between two stations based on geographical distance
    Returns a dictionary with the complete route information including coordinates
    """
    # Build the graph of the metro network with coordinates
    graph, station_coords = build_graph_from_lines_json()
    lookup = get_normalized_lookup()

    start_station = lookup.get(normalize(start_station), start_station)
    end_station   = lookup.get(normalize(end_station),   end_station)

    if start_station not in graph:
        return {"error": f"Start station '{start_station}' not found in the metro network.",
                "path": [], "total_stops": 0, "segments": []}

    if end_station not in graph:
        return {"error": f"Destination station '{end_station}' not found in the metro network.",
                "path": [], "total_stops": 0, "segments": []}
    
    # Run Dijkstra's algorithm
    path, total_distance, _ = dijkstra(graph, start_station, end_station)
    
    if not path or total_distance == float('inf'):
        return {
            "error": "No route found between the specified stations.",
            "path": [],
            "total_stops": 0,
            "segments": []
        }

    segments = identify_line_changes(path)
    
    # Use cached coordinates instead of making API calls again
    coordinates = {}
    for station_name in path:
        if station_name in station_coords:
            lat, lng = station_coords[station_name]
            coordinates[station_name] = {"lat": lat, "lng": lng}
    
    # Add coordinates to the segments
    for segment in segments:
        segment_stations = segment["stations"]
        segment["station_coordinates"] = [coordinates.get(s, {"lat": 0, "lng": 0}) for s in segment_stations]
    
    # Calculate physical distance in kilometers
    physical_distance = 0
    for i in range(len(path) - 1):
        if path[i] in coordinates and path[i+1] in coordinates:
            coord1 = coordinates[path[i]]
            coord2 = coordinates[path[i+1]]
            # Calculate approximate distance in km (simplified)
            lat1, lon1 = coord1["lat"], coord1["lng"]
            lat2, lon2 = coord2["lat"], coord2["lng"]
            # Use haversine formula for more accurate distances
            physical_distance += calculate_distance(lat1, lon1, lat2, lon2) / 100  # Approximate conversion
    
    # Build the response
    return {
        "path": path,
        "total_stops": len(path) - 1,
        "total_line_changes": len(segments) - 1,
        "total_distance_km": round(physical_distance, 2),
        "segments": segments,
        "coordinates": coordinates
    }

def search_stations_by_name(name):
    name = normalize(name)
    found_stations = set()
    for line in load_lines_data():
        for station in line.get("stations", []):
            if name in normalize(station):
                found_stations.add(station)
    return sorted(found_stations)