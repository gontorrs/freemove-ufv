import heapq
import math
from typing import Dict, List, Tuple, Set, Optional
from station import Station

def calculate_distance(station1: Station, station2: Station) -> float:
    """Calculate the geographical distance between two stations using their coordinates"""
    if not station1.coordinates or not station2.coordinates:
        return 1.0  # Default distance if coordinates not available
    
    # Get latitude and longitude
    lat1, lon1 = station1.coordinates
    lat2, lon2 = station2.coordinates
    
    # Calculate Euclidean distance
    # For a more accurate calculation, you could implement the Haversine formula instead
    return math.sqrt((lat2 - lat1) ** 2 + (lon2 - lon1) ** 2)

def build_graph(stations: Dict[str, Station]) -> Dict[str, Dict[str, float]]:
    """
    Build a graph representation of the metro network
    Returns a dictionary mapping station names to their adjacent stations and distances
    """
    graph = {}
    
    # Initialize graph with all stations
    for name, station in stations.items():
        graph[name] = {}
    
    # Add connections based on metro lines
    for name, station in stations.items():
        for line in station.lines:
            # Get adjacent stations in this line
            adjacent = line.get_adjacent_stations(station)
            
            if adjacent:
                if adjacent["previous"]:
                    prev_name = adjacent["previous"].name
                    graph[name][prev_name] = calculate_distance(station, adjacent["previous"])
                
                if adjacent["next"]:
                    next_name = adjacent["next"].name
                    graph[name][next_name] = calculate_distance(station, adjacent["next"])
    
    return graph

def dijkstra(graph: Dict[str, Dict[str, float]], start: str, end: str) -> Tuple[List[str], float]:
    """
    Implementation of Dijkstra's algorithm to find the shortest path between two stations
    Returns a tuple of (path, total_distance)
    """
    # Priority queue for Dijkstra's algorithm
    queue = [(0, start, [])]  # (distance, station, path)
    visited = set()
    
    while queue:
        # Get the station with the smallest distance
        (distance, current, path) = heapq.heappop(queue)
        
        # Skip if we've already processed this station
        if current in visited:
            continue
        
        # Mark as visited and update path
        visited.add(current)
        path = path + [current]
        
        # If we reached our destination, return the path and total distance
        if current == end:
            return path, distance
        
        # Check all neighbors of the current station
        for neighbor, neighbor_distance in graph.get(current, {}).items():
            if neighbor not in visited:
                # Calculate new distance and add to priority queue
                new_distance = distance + neighbor_distance
                heapq.heappush(queue, (new_distance, neighbor, path))
    
    # If no path is found
    return [], float('inf')

def get_line_changes(path: List[str], stations: Dict[str, Station]) -> List[Dict]:
    """
    Analyze a path and identify where line changes occur
    Returns a list of segments, each representing travel on a single line
    """
    if not path or len(path) < 2:
        return []
    
    segments = []
    current_segment = {
        "line": None,
        "stations": [path[0]],
        "from_station": path[0],
    }
    
    for i in range(1, len(path)):
        current = path[i]
        previous = path[i-1]
        
        # Get the station objects
        current_station = stations[current]
        previous_station = stations[previous]
        
        # Find the common line between these stations
        common_lines = [line for line in current_station.lines if line in previous_station.lines]
        
        if common_lines:
            # We have a common line - choose the first one
            line = common_lines[0]
            
            if current_segment["line"] is None:
                # First segment - set the line
                current_segment["line"] = line
                current_segment["stations"].append(current)
            elif current_segment["line"] == line:
                # Continuing on the same line
                current_segment["stations"].append(current)
            else:
                # Line change detected
                current_segment["to_station"] = previous
                segments.append(current_segment)
                
                # Start a new segment
                current_segment = {
                    "line": line,
                    "stations": [previous, current],
                    "from_station": previous,
                }
        else:
            # No common line found - this shouldn't happen with proper data
            # but handle it gracefully anyway
            current_segment["stations"].append(current)
    
    # Don't forget to add the last segment
    if current_segment["stations"]:
        current_segment["to_station"] = path[-1]
        segments.append(current_segment)
    
    # Format the output for API response
    formatted_segments = []
    for segment in segments:
        formatted_segments.append({
            "line": segment["line"].name if segment["line"] else "Unknown",
            "line_color": segment["line"].color if segment["line"] else "#000000",
            "from_station": segment["from_station"],
            "to_station": segment["to_station"],
            "stops": len(segment["stations"]) - 1,
            "stations": segment["stations"]
        })
    
    return formatted_segments

def find_route(start_station: str, end_station: str, stations: Dict[str, Station]) -> Dict:
    """
    Find the best route between two stations
    Returns a dictionary with the route information
    """
    # Build the graph of the metro network
    graph = build_graph(stations)
    
    # Run Dijkstra's algorithm
    path, total_distance = dijkstra(graph, start_station, end_station)
    
    if not path:
        return {
            "error": "No route found between the specified stations.",
            "path": [],
            "total_stops": 0,
            "segments": []
        }
    
    # Get line changes and format the result
    segments = get_line_changes(path, stations)
    
    return {
        "path": path,
        "total_stops": len(path) - 1,
        "total_line_changes": len(segments) - 1,
        "segments": segments
    }