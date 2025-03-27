from fastapi import FastAPI
import uvicorn
from fastapi.middleware.cors import CORSMiddleware
from citram_api.api.stops.stops import get_stops_by_zip_code

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"message": "Madrid Metro Navigation System", "status": "operational with ssh and rasberry"}

@app.get("/stations")
def get_stations():
    data = get_stops_by_zip_code("28003")
    all_stops = data.get("stops", {}).get("Stop", [])
    

    metro_stops = [
    {
        "name": stop["name"],
        "coordinates": [
            stop["coordinates"]["latitude"],
            stop["coordinates"]["longitude"]
        ],
        "lines": [
            line.split("__")[1] for line in (
                stop["codLines"]["Line"]
                if isinstance(stop["codLines"]["Line"], list)
                else [stop["codLines"]["Line"]]
            )
        ],
    }
    for stop in all_stops
    if stop.get("codMode") == "4"
]


    return {"stations": metro_stops}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)