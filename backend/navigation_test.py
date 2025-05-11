import unittest
from unittest.mock import MagicMock, patch
import navigation
from station import Station, MetroStation
from line import Line
import sys

class VerboseTestCase(unittest.TestCase):
    def setUp(self):
        print(f"\n{'='*80}")
        print(f"STARTING TEST: {self._testMethodName}")
        print(f"{'='*80}")
        super().setUp()
    
    def tearDown(self):
        result = self._outcome.result
        if result.wasSuccessful():
            print(f"\n✓ TEST PASSED: {self._testMethodName}")
        else:
            print(f"\n✗ TEST FAILED: {self._testMethodName}")
        print(f"{'='*80}")
        super().tearDown()

class TestNavigation(VerboseTestCase):
    
    def setUp(self):
        super().setUp()
        print("Setting up test metro network with stations and lines...")
        
        # Create test stations
        self.stations = {}
        
        # Create stations with coordinates
        sol = MetroStation("Sol", (0, 0), True)
        moncloa = MetroStation("Moncloa", (0, 5), False)
        atocha = MetroStation("Atocha", (3, 0), True)
        chamartin = MetroStation("Chamartin", (3, 5), True)
        nuevos_ministerios = MetroStation("Nuevos Ministerios", (2, 3), False)
        plaza_castilla = MetroStation("Plaza Castilla", (1, 7), True)
        
        # Store stations in dictionary
        self.stations["Sol"] = sol
        self.stations["Moncloa"] = moncloa
        self.stations["Atocha"] = atocha
        self.stations["Chamartin"] = chamartin
        self.stations["Nuevos Ministerios"] = nuevos_ministerios
        self.stations["Plaza Castilla"] = plaza_castilla
        
        print(f"Created {len(self.stations)} test stations: {', '.join(self.stations.keys())}")
        
        # Create test lines
        line1 = Line("Line 1", "#ff0000")  # Red line - vertical
        line2 = Line("Line 2", "#00ff00")  # Green line - horizontal
        line3 = Line("Line 3", "#0000ff")  # Blue line - diagonal
        line4 = Line("Line 4", "#ffff00")  # Yellow line - connecting to plaza castilla
        
        # Add stations to Line 1 (vertical)
        line1.add_station(moncloa)
        line1.add_station(nuevos_ministerios)
        line1.add_station(sol)
        
        # Add stations to Line 2 (horizontal)
        line2.add_station(sol)
        line2.add_station(atocha)
        
        # Add stations to Line 3 (diagonal)
        line3.add_station(moncloa)
        line3.add_station(nuevos_ministerios)
        line3.add_station(chamartin)
        
        # Add stations to Line 4
        line4.add_station(chamartin)
        line4.add_station(plaza_castilla)
        
        self.lines = [line1, line2, line3, line4]
        
        print(f"Created {len(self.lines)} test lines:")
        for line in self.lines:
            print(f"  - {line.name} ({line.color}): {', '.join([s.name for s in line.stations])}")
        
        # Create a test graph for direct testing of Dijkstra's algorithm
        self.test_graph = {
            "Sol": {"Nuevos Ministerios": 3.6, "Atocha": 3.0},
            "Moncloa": {"Nuevos Ministerios": 3.6},
            "Atocha": {"Sol": 3.0},
            "Chamartin": {"Nuevos Ministerios": 2.8, "Plaza Castilla": 2.8},
            "Nuevos Ministerios": {"Sol": 3.6, "Moncloa": 3.6, "Chamartin": 2.8},
            "Plaza Castilla": {"Chamartin": 2.8}
        }
        
        print("Test graph created for Dijkstra algorithm testing")
    
    def test_calculate_distance(self):
        """Test the distance calculation between stations"""
        print("\nTesting distance calculation between stations...")
        
        sol = self.stations["Sol"]
        atocha = self.stations["Atocha"]
        
        # Expected distance using the Euclidean formula: sqrt((3-0)^2 + (0-0)^2) = 3
        expected_distance = 3.0
        actual_distance = navigation.calculate_distance(sol, atocha)
        
        print(f"Calculating distance between Sol {sol.coordinates} and Atocha {atocha.coordinates}")
        print(f"  Expected: {expected_distance}, Actual: {actual_distance}")
        
        self.assertAlmostEqual(expected_distance, actual_distance, places=1)
        print("✓ Distance calculation matches expected value")
        
        # Test with stations without coordinates
        station1 = Station("NoCoords1")
        station2 = Station("NoCoords2")
        
        # Should return default distance of 1.0
        default_distance = navigation.calculate_distance(station1, station2)
        print(f"Testing stations without coordinates (NoCoords1, NoCoords2)")
        print(f"  Expected default: 1.0, Actual: {default_distance}")
        
        self.assertEqual(1.0, default_distance)
        print("✓ Default distance is used when coordinates are missing")
    
    def test_build_graph(self):
        """Test building the graph representation of the metro network"""
        print("\nTesting graph building from metro network...")
        
        graph = navigation.build_graph(self.stations)
        print(f"Built graph with {len(graph)} nodes")
        
        # Check if all stations are in the graph
        for station_name in self.stations.keys():
            self.assertIn(station_name, graph)
        print("✓ All stations are represented in the graph")
        
        # Check some specific connections
        self.assertIn("Nuevos Ministerios", graph["Sol"])
        self.assertIn("Sol", graph["Nuevos Ministerios"])
        self.assertIn("Atocha", graph["Sol"])
        print("✓ Expected connections exist in the graph")
        
        # Check a connection weight
        self.assertAlmostEqual(3.0, graph["Sol"]["Atocha"], places=1)
        print(f"✓ Connection weight Sol -> Atocha is correct: {graph['Sol']['Atocha']}")
        
        # Check non-connected stations
        self.assertNotIn("Atocha", graph["Moncloa"])
        print("✓ Non-connected stations are correctly not linked in the graph")
        
        print("\nSample of the graph structure:")
        for station, connections in list(graph.items())[:3]:
            print(f"  {station} connects to: {connections}")
    
    def test_dijkstra(self):
        """Test Dijkstra's algorithm with known graph"""
        print("\nTesting Dijkstra's algorithm with known graph...")
        
        # Test direct path
        print("\nTesting direct path: Sol -> Atocha")
        path, distance = navigation.dijkstra(self.test_graph, "Sol", "Atocha")
        print(f"  Path found: {' -> '.join(path)}")
        print(f"  Total distance: {distance}")
        
        self.assertEqual(["Sol", "Atocha"], path)
        self.assertEqual(3.0, distance)
        print("✓ Direct path is correct")
        
        # Test path with multiple stops
        print("\nTesting multi-stop path: Moncloa -> Sol")
        path, distance = navigation.dijkstra(self.test_graph, "Moncloa", "Sol")
        print(f"  Path found: {' -> '.join(path)}")
        print(f"  Total distance: {distance}")
        
        self.assertEqual(["Moncloa", "Nuevos Ministerios", "Sol"], path)
        self.assertAlmostEqual(7.2, distance, places=1)
        print("✓ Multi-stop path is correct")
        
        # Test path not found
        print("\nTesting path not found scenario")
        disconnected_graph = {
            "Sol": {"Atocha": 3.0},
            "Moncloa": {}  # Disconnected node
        }
        path, distance = navigation.dijkstra(disconnected_graph, "Moncloa", "Sol")
        print(f"  Path found: {path}")
        print(f"  Distance returned: {distance}")
        
        self.assertEqual([], path)
        self.assertEqual(float('inf'), distance)
        print("✓ Path not found is correctly handled")
    
    def test_get_line_changes(self):
        """Test identifying line changes in a path"""
        print("\nTesting line change identification in paths...")
        
        # Path with no line change (all on Line 1)
        print("\nTesting path with no line change: Moncloa -> Nuevos Ministerios -> Sol")
        path = ["Moncloa", "Nuevos Ministerios", "Sol"]
        segments = navigation.get_line_changes(path, self.stations)
        
        print(f"  Number of segments found: {len(segments)}")
        for i, segment in enumerate(segments):
            print(f"  Segment {i+1}: Line {segment['line']}, {segment['from_station']} -> {segment['to_station']}, {segment['stops']} stops")
        
        self.assertEqual(1, len(segments))
        self.assertEqual("Line 1", segments[0]["line"])
        self.assertEqual("Moncloa", segments[0]["from_station"])
        self.assertEqual("Sol", segments[0]["to_station"])
        self.assertEqual(2, segments[0]["stops"])
        print("✓ Path with no line changes correctly identified")
        
        # Path with a line change
        print("\nTesting path with line change: Sol -> Nuevos Ministerios -> Chamartin")
        path = ["Sol", "Nuevos Ministerios", "Chamartin"]
        segments = navigation.get_line_changes(path, self.stations)
        
        print(f"  Number of segments found: {len(segments)}")
        for i, segment in enumerate(segments):
            print(f"  Segment {i+1}: Line {segment['line']}, {segment['from_station']} -> {segment['to_station']}, {segment['stops']} stops")
        
        self.assertEqual(2, len(segments))
        self.assertEqual("Line 1", segments[0]["line"])  # Sol to Nuevos Ministerios (Line 1)
        self.assertEqual("Line 3", segments[1]["line"])  # Nuevos Ministerios to Chamartin (Line 3)
        print("✓ Line changes correctly identified")
    
    def test_find_route(self):
        """Test the full route finding functionality"""
        print("\nTesting full route finding functionality...")
        
        # Mock build_graph and dijkstra to test find_route in isolation
        print("\nTesting route from Sol to Chamartin with mocked path")
        with patch('navigation.build_graph', return_value=self.test_graph):
            with patch('navigation.dijkstra', return_value=(["Sol", "Nuevos Ministerios", "Chamartin"], 6.4)):
                route = navigation.find_route("Sol", "Chamartin", self.stations)
                
                print(f"  Path found: {' -> '.join(route['path'])}")
                print(f"  Total stops: {route['total_stops']}")
                print(f"  Line changes: {route['total_line_changes']}")
                print(f"  Number of segments: {len(route['segments'])}")
                
                for i, segment in enumerate(route['segments']):
                    print(f"  Segment {i+1}: Line {segment['line']} ({segment['line_color']}), {segment['from_station']} -> {segment['to_station']}")
                
                self.assertEqual(["Sol", "Nuevos Ministerios", "Chamartin"], route["path"])
                self.assertEqual(2, route["total_stops"])
                self.assertEqual(1, route["total_line_changes"])
                self.assertEqual(2, len(route["segments"]))
                print("✓ Route information is correct")
                
                # Test route not found
                print("\nTesting route not found scenario")
                with patch('navigation.dijkstra', return_value=([], float('inf'))):
                    route = navigation.find_route("Sol", "NonExistent", self.stations)
                    print(f"  Error message: {route.get('error', 'None')}")
                    
                    self.assertIn("error", route)
                    print("✓ Error handling for route not found is correct")

if __name__ == "__main__":
    print(f"\n{'='*80}")
    print(f"RUNNING NAVIGATION MODULE TESTS")
    print(f"{'='*80}")
    unittest.main(verbosity=2)