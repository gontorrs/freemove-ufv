#!/bin/bash

# Script to create the FastAPI container and run it
# The container is named fastapi-backend
# The container is run in detached mode
# The container's port 80 is mapped to the host's port 80
# The current directory is mounted to /code/app in the container
# so make sure you run this script from the root of the project

# Build the FastAPI container
docker build -t fastapi .

# Run the FastAPI container
docker run -d --name fastapi-backend -p 8000:8000 -v .:/code/app fastapi