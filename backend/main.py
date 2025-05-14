from fastapi import FastAPI, Request, HTTPException, Depends, status
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
import uvicorn
from utils import DataManager
from station import MetroStation
import line
from fastapi.middleware.cors import CORSMiddleware
from alerts import get_alerts_for_stations
from navigation import find_route
from citram_api.api.lines.lines import get_line_info
from citram_api.api.stops.stops import get_stops_by_zip_code, get_stop_times, get_nearest_stops
from alerts import add_alert, AlertInput, remove_alerts
from alerts import get_preset_alerts
import json
from navigation import find_route, normalize
from sqlalchemy import create_engine, Column, Integer, String, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from pydantic import BaseModel, EmailStr, Field
from passlib.context import CryptContext
from os import getenv
from datetime import datetime, timedelta
from jose import jwt, JWTError
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from typing import Optional
from dotenv import load_dotenv
from fastapi.responses import JSONResponse

# Load environment variables
load_dotenv()

# Database setup
DB_HOST = getenv("DB_HOST", "db")
DB_PORT = getenv("DB_PORT", "5432")
DB_USER = getenv("DB_USER", "postgres")
DB_PASSWORD = getenv("DB_PASSWORD", "postgres")
DB_NAME = getenv("DB_NAME", "user_preferences_db")
DATABASE_URL = f"postgresql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"

# SQLAlchemy models
Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    
    user_id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    pw_hash = Column(String)
    colorblind_type = Column(String, nullable=True)
    font_size = Column(Integer, nullable=True)
    transportation_mode = Column(String, nullable=True)

# Create the database engine
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# JWT settings
SECRET_KEY = getenv("SECRET_KEY", "YOUR_SECRET_KEY_HERE")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = int(getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30"))

# OAuth2 scheme for token authentication
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

# Pydantic models for request/response
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    colorblind_type: Optional[str] = None
    font_size: Optional[int] = None
    transportation_mode: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# Font size models
class FontSizeUpdate(BaseModel):
    font_size: int

class FontSizeResponse(BaseModel):
    font_size: int

# Color preference models
class ColorPreferenceUpdate(BaseModel):
    colorblind_type: str

class ColorPreferenceResponse(BaseModel):
    colorblind_type: Optional[str] = None

# Create SQLAlchemy model for favorite stations - add with other models
class FavoriteStation(Base):
    __tablename__ = "favourite_stations"
    
    favourite_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.user_id"))
    stop_name = Column(String, nullable=False)

# Database dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Security functions
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def authenticate_user(db, email: str, password: str):
    user = db.query(User).filter(User.email == email).first()
    if not user:
        return False
    if not verify_password(password, user.pw_hash):
        return False
    return user

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
        token_data = TokenData(email=email)
    except JWTError:
        raise credentials_exception
    user = db.query(User).filter(User.email == token_data.email).first()
    if user is None:
        raise credentials_exception
    return user

# Startup and shutdown events
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Get the external API to fetch stations required by zip codes
    print("Starting up...")
    # graph = DataManager.build_and_save_graph() # Build the graph and save it to a file to calculate routes over it
    # print(graph)
    # if graph:
    #     print("Graph built and saved successfully.")
    # else:
    #     print("Failed to build and save the graph.")

    # Create database tables if they don't exist
    print("Checking database connection...")
    try:
        # Tables should already be created by the init.sql script in the db container
        # This is just to verify the connection is working
        conn = engine.connect()
        conn.close()
        print("Database connection successful!")
    except Exception as e:
        print(f"Database connection error: {e}")

    get_stations_and_save() # Fetching and saving stations
    DataManager.initialize_data()  # Load the saved data into the environment

    yield
    
    # Code to run at shutdown
    print("Shutting down...")


app = FastAPI(lifespan=lifespan)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# User registration endpoint
@app.post("/users/register", response_model=Token)
def register_user(user_data: UserCreate, db: Session = Depends(get_db)):
    """Register a new user and return an access token"""
    # Check if email already exists
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create new user with hashed password
    hashed_password = get_password_hash(user_data.password)
    new_user = User(
        email=user_data.email,
        pw_hash=hashed_password,
        colorblind_type=user_data.colorblind_type,
        font_size=user_data.font_size,
        transportation_mode=user_data.transportation_mode
    )
    
    # Save to database
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # Create access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": new_user.email},
        expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

# User login endpoint (form-based for swagger UI)
@app.post("/token", response_model=Token)
def login_form_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    """Login using form data and get access token (for Swagger UI)"""
    user = authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email},
        expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

# User login endpoint (JSON-based for API clients)
@app.post("/users/login", response_model=Token)
def login_for_access_token(user_credentials: UserLogin, db: Session = Depends(get_db)):
    """Login using JSON and get access token"""
    user = authenticate_user(db, user_credentials.email, user_credentials.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email},
        expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

# Get user profile endpoint (protected)
@app.get("/users/me")
def read_users_me(current_user: User = Depends(get_current_user)):
    """Get current user profile information"""
    return {
        "email": current_user.email,
        "colorblind_type": current_user.colorblind_type,
        "font_size": current_user.font_size,
        "transportation_mode": current_user.transportation_mode
    }

# User profile update model
class UserUpdate(BaseModel):
    colorblind_type: Optional[str] = None
    font_size: Optional[int] = None
    transportation_mode: Optional[str] = None

# Update user preferences endpoint
@app.put("/users/preferences")
def update_user_preferences(
    preferences: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update current user preferences"""
    # Update only provided values
    if preferences.colorblind_type is not None:
        current_user.colorblind_type = preferences.colorblind_type
    if preferences.font_size is not None:
        current_user.font_size = preferences.font_size
    if preferences.transportation_mode is not None:
        current_user.transportation_mode = preferences.transportation_mode
    
    # Save changes to database
    db.commit()
    db.refresh(current_user)
    
    return {
        "message": "Preferences updated successfully",
        "user": {
            "email": current_user.email,
            "colorblind_type": current_user.colorblind_type,
            "font_size": current_user.font_size,
            "transportation_mode": current_user.transportation_mode
        }
    }

# Add these imports if not already present
from pydantic import BaseModel, EmailStr, Field
from typing import Optional

# Font size models
class FontSizeUpdate(BaseModel):
    font_size: int

class FontSizeResponse(BaseModel):
    font_size: int

# Color preference models
class ColorPreferenceUpdate(BaseModel):
    colorblind_type: str

class ColorPreferenceResponse(BaseModel):
    colorblind_type: Optional[str] = None

# Favorite station models
class FavoriteStationAdd(BaseModel):
    station_name: str

class FavoriteStationResponse(BaseModel):
    favourite_id: int
    station_name: str

# 1. Endpoint to add a station to favorites
@app.post("/users/favorites", response_model=FavoriteStationResponse)
def add_favorite_station(
    station_data: FavoriteStationAdd,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Add a station to the user's favorites"""
    # First check if this station is already a favorite
    existing_favorite = db.query(FavoriteStation).filter(
        FavoriteStation.user_id == current_user.user_id,
        FavoriteStation.stop_name == station_data.station_name
    ).first()
    
    if existing_favorite:
        # Already a favorite, return existing record
        return {"favourite_id": existing_favorite.favourite_id, "station_name": existing_favorite.stop_name}
        
    # Add new favorite
    new_favorite = FavoriteStation(
        user_id=current_user.user_id,
        stop_name=station_data.station_name
    )
    
    db.add(new_favorite)
    db.commit()
    db.refresh(new_favorite)
    
    return {"favourite_id": new_favorite.favourite_id, "station_name": new_favorite.stop_name}

# 2. Endpoint to remove a station from favorites
@app.delete("/users/favorites/{station_name}")
def remove_favorite_station(
    station_name: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Remove a station from the user's favorites"""
    favorite = db.query(FavoriteStation).filter(
        FavoriteStation.user_id == current_user.user_id,
        FavoriteStation.stop_name == station_name
    ).first()
    
    if not favorite:
        raise HTTPException(status_code=404, detail="Station not found in favorites")
    
    db.delete(favorite)
    db.commit()
        
    return {"message": f"Station {station_name} removed from favorites"}

# 3. Endpoint to get all favorite stations
@app.get("/users/favorites")
def get_user_favorites(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all favorite stations for the current user"""
    favorites = db.query(FavoriteStation).filter(
        FavoriteStation.user_id == current_user.user_id
    ).all()
    
    return {"favorites": [fav.stop_name for fav in favorites]}

@app.get("/")
def root():
    return {"message": "Madrid Metro Navigation System", "status": "operational with ssh and rasberry"}

@app.get("/stations")
def get_all_stations():
    """Get all stations in the system"""
    stations = DataManager.get_stations()
    return {
        "stations": DataManager.get_stations_for_api(stations)
    }

@app.get("/allstations")
def get_all_stations_coord():
    """Get all stations in the system"""
    with open("station_coordinates.json", "r", encoding="utf-8") as f:
        data = json.load(f)
    return JSONResponse(content=data)

@app.get("/station/{station_name}")
def get_station_details(station_name: str):
    """Get detailed information about a specific station"""
    station_name = station_name.capitalize()
    stations = DataManager.get_stations()
    
    if not stations or station_name not in stations:
        return {"error": "Station not found"}
    
    station = stations[station_name]
    return {
        "name": station.name,
        "coordinates": station.coordinates,
        "type": "metro" if isinstance(station, MetroStation) else "regular",
        "accessibility": station.accessibility,
        "lines": [{
            "name": line.name,
            "color": line.color
        } for line in station.lines],
        "times": getattr(station, "times", [])
    }

@app.get("/linesJSON")
def get_all_line_JSON():
    """Return the original lines.json content as-is"""
    with open("lines.json", "r", encoding="utf-8") as f:
        data = json.load(f)
    return JSONResponse(content=data)

@app.get("/lines")
def get_all_lines():
    """Get list of all metro lines"""
    lines = DataManager.get_lines()
    return {
        "lines": [{
            "name": line.name,
            "color": line.color,
            "stations": len(line.stations)
        } for line in lines]
    }

@app.get("/lines/{line_name}")
def get_line_details(line_name: str):
    """Get detailed information about a specific line"""
    line_name = line_name.title()
    lines = DataManager.get_lines()
    
    for line in lines:
        if line.name == line_name:
            return {
                "name": line.name,
                "color": line.color,
                "stations": [{
                    "name": station.name,
                    "position": index+1
                } for index, station in enumerate(line.stations)]
            }
    
    return {"error": "Line not found"}

def get_uniqueStops_zipcode(zip_codes):
    seen_codstops = set()
    unique_stops = []
    print(f"Fetching stops for zip codes: {zip_codes}")

    for zip_code in zip_codes:
        data = get_stops_by_zip_code(zip_code)
        stops = data.get("stops", {}).get("Stop", [])
        for stop in stops:
            cod_stop = stop.get("codStop")
            if cod_stop not in seen_codstops:
                unique_stops.append(stop)
                seen_codstops.add(cod_stop)

    return {
        "stops": {
            "Stop": unique_stops
        }
    }


@app.get("/station_files")
def get_stations_and_save(): # 28013 is for testing new stations 
    """Get all stations and save them to stations.json file """
    print(f"Getting stations")
    # zip_codes = ["28003", "28007", "28015", "28043"]
    zip_codes = ["28003"]
    # zip_codes = ["28003", "28015", "28010", "28006", "28020", "29039", "28036", "28004"]
    print(f"Fetching stops for zip code: {zip_codes}")

    data = get_uniqueStops_zipcode(zip_codes)

    all_stops = data.get("stops", {}).get("Stop", [])

    stations = {}

    for stop in all_stops:
        if stop.get("codMode") != "4": # 4 is for only metro stops
            continue

        cod_stop = stop["codStop"]
        stop_type = stop["stopType"]
        name = stop["name"]
        coordinates = stop["coordinates"]
        accessibility = stop.get("access", 0)

        lines = stop["codLines"]["Line"]
        if not isinstance(lines, list):
            lines = [lines]

        parsed_lines = []
        parsed_times = []

        for cod_line in lines:
            try:
                line_info = get_line_info(cod_line)

                if not line_info or "lines" not in line_info:
                    print(f"❌ No se pudo obtener información de línea: {cod_line}")
                    continue

                color = line_info.get("lines", {}).get("LineInformation", {}).get("color", "unknown")
                short_name = cod_line.split("__")[1]

                parsed_lines.append({
                    "name": short_name,
                    "color": color
                })

                # Intentar obtener tiempos
                itineraries = line_info.get("lines", {}).get("LineInformation", {}).get("itinerary", {}).get("Itinerary", [])
                if not itineraries:
                    continue

                cod_itinerary = itineraries[0]["codItinerary"]
                times_data = get_stop_times(cod_stop, stop_type, cod_itinerary)
                times = times_data.get("stopTimes", {}).get("times", {}).get("Time", [])

                for t in times:
                    parsed_times.append({
                        "destination": t["destination"],
                        "line": t["line"]["shortDescription"],
                        "time": t["time"]
                    })

            except Exception as e:
                print(f"⚠️ Error procesando línea {cod_line} en parada {cod_stop}: {e}")
                continue


        stations[name.capitalize()] = {
            "codStop": cod_stop,
            "coordinates": [coordinates["latitude"], coordinates["longitude"]],
            "accessibility": accessibility,
            "lines": parsed_lines,
            "times": parsed_times
        }

    with open("stations.json", "w", encoding="utf-8") as f:
        json.dump(stations, f, ensure_ascii=False, indent=4)

    return {"message": f"{len(stations)} stations with times saved successfully."}


@app.get("/alerts/presets")
def get_presets():
    return get_preset_alerts()



@app.post("/alerts")
async def get_alerts_for_given_stations(request: Request):
    body = await request.json()
    station_names = body.get("stations", [])
    return get_alerts_for_stations(station_names)



@app.post("/alerts/report")
def report_alert(alert: AlertInput):
    return add_alert(alert)

@app.post("/alerts/remove")
async def remove_station_alerts(request: Request):
    body = await request.json()
    station = body.get("station")
    if not station:
        raise HTTPException(status_code=400, detail="Station name is required")
    return remove_alerts(station)


@app.get("/navigation/{start_station}/{end_station}")
def get_route(start_station: str, end_station: str):
    """
    Find the best route between two stations using the navigation module.
    """
    start_station = normalize(start_station)
    end_station = normalize(end_station)

    print(f"Finding route from '{start_station}' to '{end_station}'...")

    route = find_route(start_station, end_station)

    if "error" in route:
        raise HTTPException(status_code=404, detail=route["error"])
    
    try:
        with open("stations.json", "r", encoding="utf-8") as f:
            available_stations = json.load(f)
        available_station_names = set(normalize(name) for name in available_stations.keys())

        missing_stations = [station for station in route["path"] if normalize(station) not in available_station_names]

        route["out_of_range"] = bool(missing_stations)
        route["missing_stations"] = missing_stations
    except Exception as e:
        print(f"⚠️ Error al validar estaciones fuera de rango: {e}")
        route["out_of_range"] = False
        route["missing_stations"] = []

    print(f"Found route with {route['total_stops']} stops and {route['total_line_changes']} line changes")
    return route

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)