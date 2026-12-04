# MANTHAN – Pravakta Tour Collage Generator

A browser-based **MANTHAN Program Update** 3-location (6-photograph) collage generator built for **Bharatiya Jain Sanghatana (BJS)** Pravakta field visits.

## Features

- **Zero Storage & Complete Privacy**: Purely in-memory React state and temporary Blob URLs. No `localStorage`, `sessionStorage`, `IndexedDB`, cookies, database, or backend file uploads. Refreshing or closing the browser clears all data immediately.
- **3 Locations in One Collage (6 Photographs)**:
  - Shared Visit Date (auto-selected to today in `DD MMM YYYY` format) plus rolled-up Day Total Jain Families and Day Total Attendees.
  - Independent details per location (State, Location Name, Location Number, Pravakta Name, Jain Families, Male/Female/Youth attendees, and 2 event photographs each).
- **1920 × 1080 Landscape HTML Canvas Export**:
  - 3 balanced location columns with 2 large stacked photographs per column (6 total photos).
  - Direct PNG and JPG downloads with dynamic filenames (`MANTHAN_<Loc1>_<Loc2>_<Loc3>_<DD-MMM-YYYY>.png/.jpg`).

## Tech Stack

- Next.js (App Router)
- React & TypeScript
- Tailwind CSS
- Lucide React
- HTML5 Canvas

## Setup & Run Instructions

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Open your browser at [http://localhost:3000](http://localhost:3000).

4. Build for production:
   ```bash
   npm run build
   npm start
   ```
