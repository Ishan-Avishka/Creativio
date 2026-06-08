# Creativio

A full-stack brand naming starter built with React, Node.js, Express, and MongoDB.

## What it does

- Generates brand name suggestions from keywords
- Stores generation history in MongoDB
- Lets users save and remove favorite names
- Shows recent generations and saved favorites in the UI

## Project Structure

- `client/` - React app built with Vite
- `server/` - Express API with Mongoose models

## Requirements

- Node.js 18+
- MongoDB running locally or a MongoDB Atlas connection string

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure environment files:

   - `server/.env`

     ```bash
     PORT=5000
     MONGO_URI=mongodb://127.0.0.1:27017/brand_name_generator
     CLIENT_ORIGIN=http://localhost:5173
     ```

   - `client/.env`

     ```bash
     VITE_API_URL=http://localhost:5000
     ```

3. Start the app:

   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` - Run client and server together
- `npm run dev:client` - Run the React app only
- `npm run dev:server` - Run the API only
- `npm run build` - Build the client for production
- `npm run start` - Start the API in production mode

## API Endpoints

- `POST /api/brand-names/generate` - Generate names from keywords
- `GET /api/brand-names/history` - List generation history
- `DELETE /api/brand-names/history/:id` - Remove a history record
- `GET /api/brand-names/favorites` - List favorites
- `POST /api/brand-names/favorites` - Save a favorite
- `DELETE /api/brand-names/favorites/:id` - Remove a favorite
- `GET /api/health` - Health check

## Notes

The generator uses deterministic keyword-based patterns today, so it is fast and works without external AI services. The code is ready for a future OpenAI-powered naming layer if you want to add one later.
