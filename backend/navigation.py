import heapq
import json
from typing import Dict, List, Tuple, Set, Optional
from station import Station
import requests
import time
import os

def load_lines_data():
    """
    Load metro line definitions from lines.json file
    """
    try:
        with open("lines.json", "r", encoding="utf-8") as file:
            return json.load(file)
    except Exception as e:
        print(f"Error loading lines.json: {str(e)}")
        return []

def build_graph_from_lines_json() -> Dict[str, Dict[str, float]]:
    """
    Build a graph representation of the metro network from lines.json
    Returns a dictionary mapping station names to their adjacent stations and distances
    """
    graph = {}
    
    # Load line definitions from file
    lines_data = load_lines_data()
    
    # Create dictionary of stations
    for line in lines_data:
        line_stations = line.get("stations", [])
        
        # Initialize graph entries for all stations
        for station in line_stations:
            if station not in graph:
                graph[station] = {}
        
        # Add connections between consecutive stations
        for i in range(len(line_stations) - 1):
            curr_station = line_stations[i]
            next_station = line_stations[i + 1]
            
            # Add bidirectional connections with weight 1
            graph[curr_station][next_station] = 1.0
            graph[next_station][curr_station] = 1.0
    
    return graph

def build_graph(stations: Dict[str, Station]) -> Dict[str, Dict[str, float]]:
    """
    Build a graph representation of the metro network from Station objects
    Falls back to lines.json if the station objects don't have adjacency information
    """
    # Try to build from station objects first
    try:
        graph = {}
        
        # Initialize graph with all stations
        for name in stations:
            graph[name] = {}
        
        # Add connections based on metro lines
        for name, station in stations.items():
            # Group stations by line
            for line in station.lines:
                # Get adjacent stations in this line
                adjacent = line.get_adjacent_stations(station)
                
                if adjacent:
                    # Add previous station connection with weight 1
                    if adjacent["previous"]:
                        prev_name = adjacent["previous"].name
                        graph[name][prev_name] = 1.0
                    
                    # Add next station connection with weight 1
                    if adjacent["next"]:
                        next_name = adjacent["next"].name
                        graph[name][next_name] = 1.0
        
        # Check if we have a valid graph with connections
        has_connections = any(len(connections) > 0 for connections in graph.values())
        if has_connections:
            return graph
        
        # If no connections were found, fall back to lines.json
        print("No connections found in station objects, falling back to lines.json")
        return build_graph_from_lines_json()
        
    except Exception as e:
        print(f"Error building graph from station objects: {str(e)}")
        print("Falling back to lines.json")
        return build_graph_from_lines_json()

def get_line_for_connection(station1: str, station2: str) -> Tuple[str, str]:
    """
    Determine which metro line connects two adjacent stations
    Returns a tuple of (line_name, line_color)
    """
    lines_data = load_lines_data()
    
    for line in lines_data:
        stations = line.get("stations", [])
        
        # Check if both stations are in this line and adjacent
        if station1 in stations and station2 in stations:
            idx1 = stations.index(station1)
            idx2 = stations.index(station2)
            
            # Check if they're adjacent (consecutive indices)
            if abs(idx1 - idx2) == 1:
                return line["name"], line.get("color", "#CCCCCC")
    
    # Default if no matching line found
    return "Unknown", "#CCCCCC"

def dijkstra(graph: Dict[str, Dict[str, float]], start: str, end: str) -> Tuple[List[str], float, Dict[str, str]]:
    """
    Implementation of Dijkstra's algorithm to find the shortest path
    Returns a tuple of (path, total_distance, predecessors)
    The predecessors dictionary allows us to reconstruct the path
    """
    # Initialize distances with infinity for all nodes except start
    distances = {node: float('inf') for node in graph}
    distances[start] = 0
    
    # Dictionary to track predecessors for path reconstruction
    predecessors = {}
    
    # Priority queue for Dijkstra's algorithm
    queue = [(0, start)]  # (distance, station)
    visited = set()
    
    while queue:
        # Get the station with the smallest distance
        current_distance, current = heapq.heappop(queue)
        
        # Skip if we've already processed this station or found a shorter path
        if current in visited or current_distance > distances[current]:
            continue
        
        # If we reached our destination, we can stop
        if current == end:
            break
        
        # Mark as visited
        visited.add(current)
        
        # Check all neighbors of the current station
        for neighbor, weight in graph.get(current, {}).items():
            distance = current_distance + weight
            
            # If we found a shorter path to the neighbor
            if distance < distances[neighbor]:
                distances[neighbor] = distance
                predecessors[neighbor] = current
                heapq.heappush(queue, (distance, neighbor))
    
    # Reconstruct the path
    path = []
    current = end
    
    while current:
        path.append(current)
        current = predecessors.get(current)
    
    # Reverse the path to get start->end
    path.reverse()
    
    # If start is not in the path, no path was found
    if not path or path[0] != start:
        return [], float('inf'), {}
    
    return path, distances[end], predecessors

def identify_line_changes(path: List[str]) -> List[Dict]:
    """
    Identify where line changes occur in a path and break it into segments
    Each segment represents travel on a single line
    Uses lines.json to determine line information
    """
    if not path or len(path) < 2:
        return []
    
    segments = []
    current_segment = {"stations": [path[0]]}
    
    for i in range(1, len(path)):
        prev_station = path[i-1]
        current_station = path[i]
        
        # Determine which line connects these stations
        line_name, line_color = get_line_for_connection(prev_station, current_station)
        
        # If we're just starting or need to change lines
        if i == 1:
            current_segment["line"] = line_name
            current_segment["line_color"] = line_color
            current_segment["from_station"] = path[0]
        elif current_segment["line"] != line_name:
            # Line change detected - end the current segment
            current_segment["to_station"] = prev_station
            current_segment["stops"] = len(current_segment["stations"]) - 1
            segments.append(current_segment)
            
            # Start a new segment
            current_segment = {
                "line": line_name,
                "line_color": line_color,
                "from_station": prev_station,
                "stations": [prev_station]
            }
        
        # Add current station to the current segment
        current_segment["stations"].append(current_station)
    
    # Add the final segment
    current_segment["to_station"] = path[-1]
    current_segment["stops"] = len(current_segment["stations"]) - 1
    segments.append(current_segment)
    
    return segments

def find_route(start_station: str, end_station: str, stations: Dict[str, Station] = None) -> Dict:
    """
    Find the best route between two stations based on number of stops
    Returns a dictionary with the complete route information including coordinates
    """
    
    # Build the graph of the metro network

    graph = build_graph_from_lines_json()
    
    # Check if stations exist in the graph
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
    
    # Run Dijkstra's algorithm
    path, total_stops, _ = dijkstra(graph, start_station, end_station)
    
    if not path or total_stops == float('inf'):
        return {
            "error": "No route found between the specified stations.",
            "path": [],
            "total_stops": 0,
            "segments": []
        }
    
    # Get line changes information
    segments = identify_line_changes(path)
    
    # Get coordinates for each station in the path
    station_coords = {}
    
    # Try to get coordinates from the stations dictionary first (if available)
    if stations:
        for station_name in path:
            if station_name in stations and hasattr(stations[station_name], 'coordinates'):
                coords = stations[station_name].coordinates
                if coords and len(coords) == 2:
                    station_coords[station_name] = {"lat": coords[0], "lng": coords[1]}
    
    # For any stations without coordinates, fetch from OpenStreetMap
    missing_stations = [s for s in path if s not in station_coords]
    if missing_stations:
        for station_name in missing_stations:
            # Add "Metro" to station name for better results
            search_query = f"Station {station_name} Madrid"
            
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
                
                if data:
                    station_coords[station_name] = {
                        "lat": float(data[0]["lat"]),
                        "lng": float(data[0]["lon"])
                    }
                else:
                    print(f"No coordinates found for {station_name}")
                    station_coords[station_name] = {"lat": 0, "lng": 0}  # Default if not found
                
                # Be nice to the API - add a small delay between requests
                time.sleep(0.3)
                
            except Exception as e:
                print(f"Error getting coordinates for {station_name}: {str(e)}")
                station_coords[station_name] = {"lat": 0, "lng": 0}  # Default if error
    
    # Add coordinates to the segments
    for segment in segments:
        segment_stations = segment["stations"]
        segment["station_coordinates"] = [station_coords.get(s, {"lat": 0, "lng": 0}) for s in segment_stations]
    
    # Build the response
    return {
        "path": path,
        "total_stops": int(total_stops),
        "total_line_changes": len(segments) - 1,
        "segments": segments,
        "coordinates": station_coords  # Add all coordinates as a top-level property
    }