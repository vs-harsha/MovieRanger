CREATE DATABASE IF NOT EXISTS movieRanger CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE movieRanger;

-- Users table for authentication
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  fullName VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Movies table
CREATE TABLE IF NOT EXISTS movies (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  year INT NOT NULL,
  genre JSON,
  rating DECIMAL(3,1),
  description LONGTEXT,
  poster VARCHAR(500),
  banner VARCHAR(500),
  trailer VARCHAR(100),
  studio VARCHAR(100),
  duration VARCHAR(50),
  rated VARCHAR(100),
  copyright TEXT,
  formats JSON,
  languages JSON,
  audio JSON,
  isTrending BOOLEAN DEFAULT FALSE,
  isLatest BOOLEAN DEFAULT FALSE,
  isBluray BOOLEAN DEFAULT FALSE,
  isWebdl BOOLEAN DEFAULT FALSE,
  downloadLinks JSON,
  badges JSON,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_title_year (title, year)
);

-- Create index for faster queries
CREATE INDEX idx_trending ON movies(isTrending);
CREATE INDEX idx_latest ON movies(isLatest);
CREATE INDEX idx_bluray ON movies(isBluray);
CREATE INDEX idx_webdl ON movies(isWebdl);
CREATE INDEX idx_year ON movies(year);
CREATE INDEX idx_title ON movies(title);
