#!/bin/bash

# Script to create the FastAPI container and run it
# The container is named fastapi-backend
# The container is run in detached mode
# The container's port 80 is mapped to the host's port 8000
# The current directory is mounted to /code/app in the container
# so make sure you run this script from the root of the project

# Check if running tests or starting server
if [ "$1" == "tests" ]; then
    echo "==========================================================="
    echo "Running navigation unit tests..."
    echo "==========================================================="
    python3 -m unittest navigation_test.py
    
    echo -e "\n==========================================================="
    echo "Running navigation API tests..."
    echo "==========================================================="
    python3 -m unittest test_api.py
    
    exit 0
fi

# Build the FastAPI container
docker build -t fastapi .

# Run the FastAPI container
docker run -d --name fastapi-backend -p 8000:8000 -v .:/code/app fastapi

echo "Server started at http://localhost:8000"
echo "Run './test.sh tests' to run the navigation tests"