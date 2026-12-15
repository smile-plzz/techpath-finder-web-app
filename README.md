# Pathfinder Pro

A comprehensive web application designed to guide individuals in discovering their ideal tech career path through personalized recommendations and detailed insights into various specializations.

## Features

- **Career quiz**: 11 questions, one per screen, with Back/Next, keyboard shortcuts (1-9, arrows) and progress saved on the device so you can resume later.
- **Normalised matching**: each specialization is scored as a share of the most it could earn from your answers, so paths that appear in fewer options are not penalised. Results show a match percentage, the answers behind the top match, a close-call note, and the full ranking.
- **Specialization directory**: search by name, skill, tool or job title.
- **Detail pages**: overview, skills and tools, career outlook, and a career ladder with possible next moves. Tabs are deep-linkable (`/specializations/ai-ml#growth`).
- **Minimal, mobile-first UI**: light and dark themes follow the system setting, 44px+ tap targets, sticky quiz controls, safe-area aware, reduced-motion support.

## Technology Stack

- Next.js 15 (App Router, static generation), React 19, TypeScript, Tailwind CSS 4
- Scoring logic in `src/lib/scoring.ts`, shared by the quiz and the API

## How It Works

For every answered question, each option adds weight to some specializations. A specialization's match is `points earned / best possible points from the questions answered`, rounded to a percentage. Ties fall back to raw points.

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository
2. Navigate to the project directory:
   ```bash
   cd techpath-finder
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

- `src/app/page.tsx`: landing page
- `src/app/quiz/page.tsx` + `src/components/Quiz.tsx`: quiz and results
- `src/app/specializations/page.tsx` + `src/components/SpecializationBrowser.tsx`: searchable directory
- `src/app/specializations/[id]/page.tsx` + `src/components/SpecializationDetail.tsx`: statically generated detail pages
- `src/lib/scoring.ts`: match scoring
- `src/data/`: questions, specializations, career growth data

## API Endpoints

- `GET /api/specializations`: Get all specializations
- `GET /api/specializations/[id]`: Get a specific specialization
- `GET /api/questions`: Get all questions
- `GET /api/recommendations`: Get specializations and questions
- `POST /api/recommendations`: rank specializations. Body `{ "answers": { "<questionId>": "<optionId>" } }` (an array of option ids in question order also works)
- `GET /api/career-growth`: career ladders and transitions

## License

This project is open source and available under the MIT License.
