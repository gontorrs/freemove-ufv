FROM python:3.12-slim
COPY requirements.txt /code/requirements.txt
WORKDIR /code
# COPY requirements.txt /code/requirements.txt
RUN pip install --no-cache-dir --upgrade -r /code/requirements.txt
# COPY . /code/app
# CMD ["fastapi", "run", "app/main.py", "--port", "80", "--reload"]
# CMD [ "echo", "'Hello World'", ";", "sleep", "infinity" ]

# Provisional command to prevent the container from exiting
CMD ["tail", "-f", "/dev/null"] 
# CMD ["uvicorn", "app.main:app", "--reload"]