-- Create the database (must be the first command in the file)
CREATE DATABASE user_preferences_db;

-- Connect to the new database
\c user_preferences_db

-- Create Users table
CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    email VARCHAR(254) UNIQUE NOT NULL,
    pw_hash VARCHAR(500) NOT NULL,
    colorblind_type VARCHAR(20),
    font_size INT,
    transportation_mode VARCHAR(10)
);

-- Create Favourite_stations table
CREATE TABLE favourite_stations (
    favourite_id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    cod_stop VARCHAR(10) NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- Insert dummy data into Users table
INSERT INTO users (email, pw_hash, colorblind_type, font_size, transportation_mode) VALUES
('user1@example.com', '$2a$10$xJwL5v5Jz5z5z5z5z5z5zO', 'protanopia', 14, 'bus'),
('user2@example.com', '$2a$10$xJwL5v5Jz5z5z5z5z5z5zO', 'deuteranopia', 16, 'train'),
('user3@example.com', '$2a$10$xJwL5v5Jz5z5z5z5z5z5zO', NULL, 12, 'walking'),
('user4@example.com', '$2a$10$xJwL5v5Jz5z5z5z5z5z5zO', 'tritanopia', 14, 'bike'),
('admin@example.com', '$2a$10$xJwL5v5Jz5z5z5z5z5z5zO', NULL, 16, 'car');

-- Insert dummy data into Favourite_stations table
INSERT INTO favourite_stations (user_id, cod_stop) VALUES
(1, 'STOP001'),
(1, 'STOP002'),
(2, 'STOP003'),
(2, 'STOP004'),
(2, 'STOP005'),
(3, 'STOP001'),
(4, 'STOP006'),
(5, 'STOP007'),
(5, 'STOP008');