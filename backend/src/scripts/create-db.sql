-- SQL script to create the database and user for real-sublets

-- Connect to PostgreSQL as a superuser (e.g., postgres) before running this script

-- Create the database
CREATE DATABASE real_sublets;

-- Create the user (if it doesn't exist)
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'postgres') THEN
    CREATE USER postgres WITH PASSWORD 'postgres';
  END IF;
END
$$;

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE real_sublets TO postgres;

-- Connect to the newly created database
\c real_sublets;

-- The tables will be created automatically by Sequelize when the application starts
-- This script just sets up the database and user