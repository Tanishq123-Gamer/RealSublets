# Backend Setup

## Prerequisites

- Node.js 18.x or newer
- npm 8.x or newer
- PostgreSQL 12.x or newer

## Installation

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the backend root directory:
   ```bash
   cp .env.example .env
   ```

4. Edit the `.env` file with your configuration:
   ```
   PORT=3001
   JWT_SECRET=your-super-secret-jwt-key-change-this
   DB_HOST=localhost
   DB_PORT=5432
   DB_USER=your-db-username
   DB_PASSWORD=your-db-password
   DB_NAME=real_sublets
   ```

5. Create the database:
   ```sql
   CREATE DATABASE real_sublets;
   ```

6. Run database migrations:
   ```bash
   npm run migrate
   ```

7. Seed the database (optional):
   ```bash
   npm run seed
   ```

8. Start the development server:
   ```bash
   npm run dev
   ```

The backend server will start on port 3001 by default.

## API Documentation

The API documentation is available at `/api/docs` when the server is running.

## Database Schema

The database schema is managed using Sequelize migrations. To create a new migration:

```bash
npx sequelize-cli migration:generate --name migration-name
```

## Common Issues

1. **Connection Refused**: Make sure PostgreSQL is running and the credentials in `.env` are correct.
2. **JWT Secret**: Ensure `JWT_SECRET` is set in your `.env` file.
3. **Port Conflicts**: If port 3001 is in use, change the `PORT` value in your `.env` file.