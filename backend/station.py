class Station:
    def __init__(self, name, coordinates=(), accessibility=False):
        self.name = name
        self.coordinates = coordinates
        self.accessibility = accessibility
        self.lines = []  # Lines this station belongs to


    def add_to_line(self, line):
        """Add this station to a metro line"""
        if line not in self.lines:
            self.lines.append(line)
            line.add_station(self)

    def __repr__(self):
        return f"Station('{self.name}', lines={[l.name for l in self.lines]})"


class MetroStation(Station):
    def __init__(self, name, coordinates=(), accessibility=False):
        super().__init__(name, coordinates, accessibility)
        self.type = "metro"

    def __repr__(self):
        return f"MetroStation('{self.name}', lines={[l.name for l in self.lines]})"