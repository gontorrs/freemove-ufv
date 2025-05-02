# CLI connection to database

To get to connect from your terminal to the container for testing and checking the database you must run the following command:
```bash
docker exec -it postgres_db psql -U postgres -d user_preferences_db
```

# Main PostgreSQL commands:
* ```\l````is used for listing databases.
* ```\c database_name````is used for selecting a database.
* Once selected a database, ```\dt``` lists the tables (called relationships in PostrgreSQL).
* ```\i path/to/script```` is used for executing .sql files. 