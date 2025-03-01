from fastapi import FastAPI
import uvicorn
import json 
import station
from station import MetroStation as metro
import utils

app = FastAPI()

@app.get("/") # Decorator to create an endpoint in the desired route
def root():
    return {"Hello": "World"}


@app.get("/stations") # Decorator to create an endpoint in the desired route
def stations():
    stations = []

    quevedo = metro("Quevedo", (40.4331, -3.7038), "Line 2")
    noviciado = metro("Noviciado", (40.4269, -3.7065), "Line 2")
    san_bernardo = metro("San Bernardo", (40.4291, -3.7085), "Line 4")
    
    stations.append(quevedo)
    stations.append(noviciado)
    stations.append(san_bernardo)

    return {"stations": [quevedo, noviciado, san_bernardo]}

@app.get("/station/{station_name}") # Decorator to create an endpoint in the desired route
def station(station_name: str):
    station_name = station_name.capitalize()
    quevedo = metro("Quevedo", (40.4331, -3.7038), "Line 2")
    noviciado = metro("Noviciado", (40.4269, -3.7065), "Line 2")
    san_bernardo = metro("San Bernardo", (40.4291, -3.7085), "Line 4")
    
    stations = [quevedo, noviciado, san_bernardo]
    for s in stations:
        if s.name == station_name:
            return {"station": s}
    return {"station": None}

@app.get("/stations2")
def stations2():
    stations = utils.get_stations()

    return {"stations": utils.get_stations_for_api(stations)}



    
