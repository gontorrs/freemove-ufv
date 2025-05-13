import sys
import json
from navigation import load_lines_data, build_graph_from_lines_json, get_line_for_connection, find_route

def print_header(title):
    """Print a formatted header for test sections"""
    print("\n" + "="*80)
    print(f" {title} ".center(80, "="))
    print("="*80)

def test_graph_building():
    """Test building the graph from lines.json"""
    print_header("TESTING GRAPH BUILDING")
    
    graph = build_graph_from_lines_json()
    
    print(f"Graph built with {len(graph)} stations")
    
    # Show a sample of the graph
    station_sample = list(graph.keys())[:5]
    print(f"\nSample stations: {', '.join(station_sample)}")
    
    if station_sample:
        sample = station_sample[0]
        connections = graph[sample]
        print(f"\nConnections for '{sample}':")
        for dest, weight in connections.items():
            print(f"  → {dest} (weight: {weight})")
    
    return graph

def test_route_finding(graph):
    """Test finding routes between stations"""
    print_header("TESTING ROUTE FINDING")
    
    # Get some test stations
    if len(graph) < 2:
        print("Not enough stations to test routing!")
        return False
    
    stations = list(graph.keys())
    test_cases = [
        (stations[0], stations[-1]),  # First to last station
        (stations[-1], stations[0]),  # Last to first station
    ]
    
    # Add some middle stations if we have enough
    if len(stations) >= 4:
        test_cases.append((stations[1], stations[-2]))  # Second to second-to-last
    
    print(f"Testing {len(test_cases)} route combinations...\n")
    
    for start, end in test_cases:
        print(f"Finding route from '{start}' to '{end}'...")
        route = find_route(start, end)
        
        if "error" in route:
            print(f"  ❌ Error: {route['error']}")
            continue
        
        print(f"  ✅ Found route with {route['total_stops']} stops and {route['total_line_changes']} line changes")
        
        # Print a visual representation of the route
        print("\n  Route visualization:")
        print("  " + "="*60)
        
        segments = route['segments']
        for i, segment in enumerate(segments):
            line_name = segment['line']
            line_color = segment['line_color']
            stations_in_segment = segment['stations']
            
            # Print segment header
            print(f"  🚇 Line {line_name} ({line_color})")
            
            # Print stations in this segment
            for j, station in enumerate(stations_in_segment):
                if j == 0 and i > 0:  # Transfer station (already printed at the end of previous segment)
                    continue
                    
                # Determine station symbol
                if j == 0:
                    if i == 0:  # First station of first segment
                        symbol = "🔵 START"
                    else:  # Transfer station
                        symbol = "🔄 TRANSFER"
                elif j == len(stations_in_segment) - 1:
                    if i == len(segments) - 1:  # Last station of last segment
                        symbol = "🔴 END"
                    else:  # Will transfer at next station
                        symbol = "🔄 TRANSFER"
                else:  # Regular station
                    symbol = "🟢 STOP"
                    
                print(f"  │  {symbol}: {station}")
            
            # Print segment divider (except for last segment)
            if i < len(segments) - 1:
                print("  │")
                print(f"  ↓  Change to Line {segments[i+1]['line']}")
                print("  │")
        
        print("  " + "="*60)
        
        # Print detailed segment information
        print("\n  Segment details:")
        for i, segment in enumerate(route['segments']):
            print(f"    {i+1}. Line {segment['line']} ({segment['line_color']}): {segment['from_station']} → {segment['to_station']} ({segment['stops']} stops)")
        print()
    
    return True

def test_line_detection():
    """Test detecting which line connects two stations"""
    print_header("TESTING LINE DETECTION")
    
    lines_data = load_lines_data()
    
    test_cases = []
    # Find sample stations on each line
    for line in lines_data:
        stations = line.get("stations", [])
        if len(stations) >= 2:
            test_cases.append((
                stations[0], 
                stations[1], 
                line["name"], 
                line.get("color", "#CCCCCC")
            ))
    
    if not test_cases:
        print("No suitable test cases found for line detection!")
        return False
    
    print(f"Testing {len(test_cases)} line connections...\n")
    
    for s1, s2, expected_name, expected_color in test_cases:
        print(f"Testing connection between '{s1}' and '{s2}'...")
        line_name, line_color = get_line_for_connection(s1, s2)
        
        if line_name == expected_name and line_color == expected_color:
            print(f"  ✅ Correctly identified Line {line_name} ({line_color})")
        else:
            print(f"  ❌ Expected Line {expected_name} ({expected_color}), got Line {line_name} ({line_color})")
    
    return True

def main():
    """Main test function"""
    print_header("NAVIGATION MODULE TEST")
    print("This test will verify the core functionality of the navigation module.")
    
    try:
        # Test graph building
        graph = test_graph_building()
        
        # Only continue if we have a graph
        if graph:
            # Test route finding
            test_route_finding(graph)
            
            # Test line detection
            test_line_detection()
        
        print_header("TEST COMPLETE")
        print("Navigation module testing completed successfully!")
        
    except Exception as e:
        import traceback
        print_header("TEST FAILED")
        print(f"An error occurred during testing: {str(e)}")
        traceback.print_exc()
        return 1
    
    return 0

if __name__ == "__main__":
    sys.exit(main())