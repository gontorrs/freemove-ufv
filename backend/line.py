class Line:
    def __init__(self, name, color="#000000", stations=None):
        self.name = name
        self.color = color
        self.stations = stations if stations is not None else []

    def add_station(self, station, position=None):
        """Add station to line and update station's line list"""
        if position is None:
            self.stations.append(station)
        else:
            self.stations.insert(position, station)
        
        if self not in station.lines:
            station.lines.append(self)

    def get_adjacent_stations(self, station):
        """Return previous and next stations in line"""
        try:
            index = self.stations.index(station)
            return {
                "previous": self.stations[index-1] if index > 0 else None,
                "next": self.stations[index+1] if index < len(self.stations)-1 else None
            }
        except ValueError:
            return None

    def to_dict(self):
        return {
            "name": self.name,
            "color": self.color,
            "stations": [s.name for s in self.stations]
        }

    @classmethod
    def from_dict(cls, data, station_registry):
        """Create Line from JSON data using station name registry"""
        line = cls(data["name"], data.get("color", "#000000"))
        for station_name in data["stations"]:
            station = station_registry.get(station_name)
            if station:
                line.add_station(station)
        return line