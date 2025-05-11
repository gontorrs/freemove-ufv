import requests
import json
import subprocess
import time
import unittest
import sys
from fastapi.testclient import TestClient
import os

# Import your FastAPI app
from main import app
from utils import DataManager
from station import Station, MetroStation
from line import Line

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

class TestNavigationAPI(VerboseTestCase):
    
    @classmethod
    def setUpClass(cls):
        print(f"\n{'*'*80}")
        print(f"INITIALIZING API TEST ENVIRONMENT")
        print(f"{'*'*80}")
        
        # Create test data
        print("Setting up test data and initializing DataManager...")
        cls._create_test_data()
        
        # Use TestClient for testing FastAPI directly
        cls.client = TestClient(app)
        print("FastAPI TestClient initialized successfully")
        print(f"{'*'*80}\n")
    
    @classmethod
    def _create_test_data(cls):
        """Create and initialize test data for DataManager"""
        # Create a test stations dictionary
        stations = {}
        
        # Create stations with coordinates
        sol = MetroStation("Sol", (0, 0), True)
        moncloa = MetroStation("Moncloa", (0, 5), False)
        atocha = MetroStation("Atocha", (3, 0), True)
        chamartin = MetroStation("Chamartin", (3, 5), True)
        nuevos_ministerios = MetroStation("Nuevos Ministerios", (2, 3), False)
        plaza_castilla = MetroStation("Plaza Castilla", (1, 7), True)
        
        # Store stations in dictionary
        stations["Sol"] = sol
        stations["Moncloa"] = moncloa
        stations["Atocha"] = atocha
        stations["Chamartin"] = chamartin
        stations["Nuevos Ministerios"] = nuevos_ministerios
        stations["Plaza Castilla"] = plaza_castilla
        
        print(f"Created {len(stations)} test stations")
        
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
        
        lines = [line1, line2, line3, line4]
        print(f"Created {len(lines)} test lines")
        
        # Manually set the data in DataManager
        DataManager._stations = stations
        DataManager._lines = lines
        print("Test data initialized in DataManager")
        
        # Just to verify
        print(f"Stations initialized: {len(DataManager.get_stations())} stations")
        print(f"Lines initialized: {len(DataManager.get_lines())} lines")
    
    def test_navigation_endpoint(self):
        """Test the navigation API endpoint"""
        print("\nTesting the navigation API endpoint...")
        
        # Test successful route finding
        print("\nTest case: Successful route finding (Sol to Atocha)")
        start = "Sol"
        end = "Atocha"
        print(f"Making request to /navigation/{start}/{end}")
        
        response = self.client.get(f"/navigation/{start}/{end}")
        print(f"Response status code: {response.status_code}")
        
        self.assertEqual(200, response.status_code)
        print("✓ Status code is 200 OK")
        
        data = response.json()
        
        # Print a summary of the response
        print("\nResponse data summary:")
        self.assertIn("path", data)
        print(f"  Path: {' -> '.join(data['path'])}")
        
        self.assertIn("total_stops", data)
        print(f"  Total stops: {data['total_stops']}")
        
        self.assertIn("segments", data)
        print(f"  Number of segments: {len(data['segments'])}")
        
        # Verify start and end stations are in the path
        self.assertEqual(start, data["path"][0])
        print(f"✓ Start station '{start}' is first in path")
        
        self.assertEqual(end, data["path"][-1])
        print(f"✓ End station '{end}' is last in path")
        
        # Test with station that doesn't exist
        print("\nTest case: Invalid station name (Non-existent station)")
        invalid_station = "NonExistentStation"
        print(f"Making request to /navigation/{start}/{invalid_station}")
        
        response = self.client.get(f"/navigation/{start}/{invalid_station}")
        print(f"Response status code: {response.status_code}")
        print(f"Response body: {response.json()}")
        
        self.assertEqual(404, response.status_code)
        print("✓ Status code is 404 Not Found for non-existent station")
    
    def test_route_complexity(self):
        """Test routes with different complexities"""
        print("\nTesting routes with different levels of complexity...")
        
        # Test simple direct route
        print("\nTest case: Simple direct route (Sol to Atocha)")
        response = self.client.get("/navigation/Sol/Atocha")
        data = response.json()
        
        print(f"Response status code: {response.status_code}")
        print(f"Path found: {' -> '.join(data['path'])}")
        print(f"Total stops: {data['total_stops']}")
        print(f"Line changes: {data['total_line_changes']}")
        
        # Check if the path exists
        self.assertGreater(len(data["path"]), 0)
        print("✓ Path exists and has stops")
        
        # Test more complex route with line changes
        print("\nTest case: Complex route with line changes (Moncloa to Atocha)")
        response = self.client.get("/navigation/Moncloa/Atocha")
        data = response.json()
        
        print(f"Response status code: {response.status_code}")
        print(f"Path found: {' -> '.join(data['path'])}")
        print(f"Total stops: {data['total_stops']}")
        print(f"Line changes: {data['total_line_changes']}")
        
        # Print segments for better visualization
        print("\nRoute segments:")
        for i, segment in enumerate(data["segments"]):
            print(f"  Segment {i+1}: Line {segment['line']} ({segment['line_color']})")
            print(f"    From: {segment['from_station']} to {segment['to_station']}")
            print(f"    Stops: {segment['stops']}")
            print(f"    Stations: {' -> '.join(segment['stations'])}")
        
        # Should have at least one line change
        self.assertGreaterEqual(data["total_line_changes"], 1)
        print(f"✓ Complex route has {data['total_line_changes']} line changes as expected")
        
        self.assertGreater(len(data["segments"]), 1)
        print(f"✓ Complex route has {len(data['segments'])} segments as expected")
        
    def test_route_segment_data(self):
        """Test the data structure of route segments"""
        print("\nTesting route segment data structure...")
        
        print("\nTest case: Segment data structure validation (Sol to Chamartin)")
        response = self.client.get("/navigation/Sol/Chamartin")
        data = response.json()
        
        print(f"Response status code: {response.status_code}")
        print(f"Path length: {len(data['path'])} stations")
        print(f"Number of segments: {len(data['segments'])}")
        
        # Check each segment has required fields
        print("\nValidating segment data structure:")
        for i, segment in enumerate(data["segments"]):
            print(f"\nSegment {i+1}:")
            
            required_fields = ["line", "from_station", "to_station", "stops", "stations", "line_color"]
            for field in required_fields:
                self.assertIn(field, segment)
                print(f"  ✓ Field '{field}' present: {segment[field]}")
            
            # Ensure stations list contains from_station and to_station
            self.assertIn(segment["from_station"], segment["stations"])
            print(f"  ✓ From station '{segment['from_station']}' is in stations list")
            
            self.assertIn(segment["to_station"], segment["stations"])
            print(f"  ✓ To station '{segment['to_station']}' is in stations list")

if __name__ == "__main__":
    print(f"\n{'='*80}")
    print(f"RUNNING NAVIGATION API TESTS")
    print(f"{'='*80}")
    unittest.main(verbosity=2)