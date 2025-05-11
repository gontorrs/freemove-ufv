# Running the Madrid Metro Navigation Tests

This document explains how to run the tests for the Madrid Metro Navigation System, including both unit tests and API tests.

## Prerequisites

- Docker installed and running
- Python 3.x installed (for local unit testing)

## Test Types

The backend includes two types of tests:

1. **Unit Tests** (`navigation_test.py`) - Tests individual components of the navigation module
2. **API Tests** (`test_api.py`) - Tests the FastAPI endpoints and integration with the navigation system

## Running Tests Locally

For quick unit testing during development, you can run the navigation unit tests directly:

```bash
# From the backend directory
python -m unittest navigation_test.py
```

## Running Tests in Docker Container

For complete testing, especially the API tests, you should run tests inside the Docker container:

1. Build and start the container (if not already running):

```bash
# From the backend directory
docker build -t fastapi .
docker run -d --name fastapi-backend -p 8000:8000 -v .:/code/app fastapi
```

2. Run the tests inside the container:

```bash
# Execute tests inside the running container
docker exec -it fastapi-backend python -m unittest navigation_test.py
docker exec -it fastapi-backend python -m unittest test_api.py
```

3. Alternatively, use the test.sh script with the "tests" parameter:

```bash
# From the backend directory
chmod +x test.sh  # Make sure the script is executable
./test.sh tests   # Runs both test files
```

4. If running in WSL or with Docker Desktop for Windows, you might need to use:

```bash
docker exec -it fastapi-backend bash -c "python -m unittest navigation_test.py"
docker exec -it fastapi-backend bash -c "python -m unittest test_api.py"
```

## Test Output

Both test files provide detailed, verbose output showing:

- Test initialization
- What's being tested in each step
- Expected vs actual results
- Visual indicators for passed tests

## Troubleshooting

If tests fail with "None" type errors from DataManager, ensure the Docker container has proper access to the JSON data files and that `DataManager.initialize_data()` is called before running the tests.

## Note on API Tests

The API tests create their own test data in memory and don't rely on the JSON files, which makes them suitable for isolated testing. However, they must be run in the container to ensure all dependencies are available.