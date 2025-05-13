FROM postgres:16-alpine

# Create a directory for initialization scripts
RUN mkdir -p /docker-entrypoint-initdb.d

# Copy initialization script
COPY ./init.sql /docker-entrypoint-initdb.d/

# Set environment variables (these can be overridden in docker-compose.yml)
# ENV POSTGRES_USER=postgres
# ENV POSTGRES_PASSWORD=postgres
# ENV POSTGRES_DB=user_preferences_db

# Expose the PostgreSQL port
# 5432 is the default port for PostgreSQL, but we can change it to 5433 due to a conflict
EXPOSE 5433 

# The postgres image already has a default CMD/ENTRYPOINT that starts the server