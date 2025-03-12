class Station:
    def __init__(self, name, coordinates=(), connections=[]): # Constructor 
        self.name = name
        self.coordinates = coordinates  # Tuple (latitude, longitude)
        self.connections = connections  # List of connected stations

    def add_connection(self, station):
        """Add a connection to another station."""
        if station not in self.connections:
            self.connections.append(station)

    def get_connections(self):
        """Return a list of connected stations."""
        return [station.name for station in self.connections]

    def __repr__(self):
        # Only show the name of connected stations, not the full objects
        connections_str = ", ".join([conn.name for conn in self.connections]) if self.connections else "[]"
        return f"{self.__class__.__name__}('{self.name}', {self.coordinates}, connections=[{connections_str}])"

    def to_dict(self) -> dict[str, any]:
        """Convert station to a dictionary for JSON serialization."""
        return {
            "name": self.name,
            "latitude": self.coordinates[0] if self.coordinates else None,
            "longitude": self.coordinates[1] if self.coordinates else None,
            "connections": self.get_connections()  # Only store names of connected stations
        }



class MetroStation(Station):
    def __init__(self, name, coordinates=(), connections = [], metro_lines=[]):
        super().__init__(name, coordinates)
        self.metro_lines = metro_lines  # Example: 'Line 1'

    def __repr__(self):
        # Only show the name of connected stations, not the full objects
        connections_str = ", ".join([conn.name for conn in self.connections]) if self.connections else "[]"
        return f"MetroStation('{self.name}', {self.coordinates}, connections=[{connections_str}], Lines {self.metro_lines})"

    def to_dict(self) -> dict[str, any]:
        """Convert metro station to a dictionary for JSON serialization."""
        data = super().to_dict()
        data["metro_lines"] = self.metro_lines
        return data

class BusStation(Station):
    def __init__(self, name, coordinates, bus_routes):
        super().__init__(name, coordinates)
        self.bus_routes = bus_routes  # List of bus route numbers

    def __repr__(self):
        return f"BusStation('{self.name}', {self.coordinates}, Routes {self.bus_routes})"


# Example usage:
quevedo = MetroStation("Quevedo", (40.4331, -3.7038), "Line 2")
noviciado = MetroStation("Noviciado", (40.4269, -3.7065), "Line 2")
san_bernardo = MetroStation("San Bernardo", (40.4291, -3.7085), "Line 4")

bus_stop = BusStation("Plaza España", (40.4239, -3.7123), [133, 146, 3])

# Adding connections
quevedo.add_connection(noviciado)
noviciado.add_connection(san_bernardo)
san_bernardo.add_connection(bus_stop)

# Testing connections
print(quevedo.get_connections())  # ['Noviciado']
print(noviciado.get_connections())  # ['San Bernardo']
print(san_bernardo.get_connections())  # ['Plaza España']
print(bus_stop.get_connections())  # []
