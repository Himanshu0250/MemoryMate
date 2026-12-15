# MemoryMate Frontend

The frontend for MemoryMate, a personal memory management application built with React and Vite.

## Tech Stack

- React 19
- Vite
- React Router
- Tailwind CSS
- Framer Motion
- Recharts
- Lucide React

## Prerequisites

- Node.js
- npm
- A running MemoryMate backend

## Installation

Run this command from the `frontend` directory:

    npm install

## Environment Variables

Create a `.env` file in the `frontend` directory:

    VITE_API_BASE_URL=http://localhost:8000/api/v1
    VITE_GOOGLE_CLIENT_ID=your_google_client_id

`VITE_API_BASE_URL` defaults to `http://localhost:8000/api/v1` when not configured. Set it to your deployed backend API URL for production.

## Development

    npm run dev

## Production Build

    npm run build

## Lint

    npm run lint

## Preview

    npm run preview

## Deployment

Configure `VITE_API_BASE_URL` with your deployed backend API URL before building. Configure `VITE_GOOGLE_CLIENT_ID` if Google Sign-In is enabled.