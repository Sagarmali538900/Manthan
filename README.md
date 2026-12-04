# MANTHAN – Pravakta Tour Collage Generator

A browser-based **MANTHAN Program Update** photo collage generator built for **Bharatiya Jain Sanghatana (BJS)** Pravakta field visits.

## Features

- **Zero Storage & Complete Privacy**: Purely in-memory React state and temporary Blob URLs. No `localStorage`, `sessionStorage`, `IndexedDB`, cookies, database, or backend file uploads. Refreshing or closing the browser clears all data immediately.
- **Two-Section Focused Interface**:
  1. **Create Report**: Tour date (auto-selected to today in `DD MMM YYYY` format), searchable State dropdown with custom text support, Location Name, Location Number (with quick Location 1 / 2 / 3 presets and custom numbering), Pravakta Name, Number of Jain Families, and auto-calculated Attendees (`Male + Female + Youth = Total`).
  2. **Collage Preview**: Exact `1920 × 1080` (16:9 landscape) HTML5 Canvas preview with direct PNG and JPG downloads, Regenerate, Edit Details, and Clear Form actions.
- **Mandatory Two-Photo Layout**: Drag-and-drop or file-browser upload for Photo 1 (Main Event Photograph) and Photo 2 (Secondary Event Photograph), supporting `JPG`, `JPEG`, `PNG`, and `WEBP` at original quality.
- **Independent Multi-Location Workflow**: Supports back-to-back Location 1, Location 2, Location 3 reports with full memory cleanup and Blob URL revocation on Clear Form.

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
