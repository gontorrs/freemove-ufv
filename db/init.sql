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
    stop_name VARCHAR(100) NOT NULL,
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
INSERT INTO favourite_stations (user_id, stop_name) VALUES
(1, 'ISLAS FILIPINAS'),
(1, 'GUZMAN EL BUENO'),
(1, 'CANAL'),
(1, 'LEGAZPI'),
(1, 'DELICIAS'),
(2, 'MONCLOA'),
(2, 'LAS ROSAS'),
(2, 'RIOS ROSAS'),
(2, 'NUEVOS MINISTERIOS'),
(2, 'CUATRO CAMINOS'),
(3, 'PLAZA DE CASTILLA'),
(4, 'PRADILLO'),
(5, 'SAN NICASIO'),
(5, 'SOL');