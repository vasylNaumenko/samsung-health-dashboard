# Samsung Health Dashboard

<p align="center">
  <img src="screenshots/dashboard.png" alt="Dashboard Preview" width="800">
</p>

<p align="center">
  A self-hosted web dashboard for visualizing and analyzing your Samsung Galaxy Watch health data.
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#quick-start">Quick Start</a> •
  <a href="#screenshots">Screenshots</a> •
  <a href="#api">API</a>
</p>

---

## Features

| Module | Description |
|--------|-------------|
| **Heart Rate** | Daily trends, min/max/avg statistics, heart rate zones distribution |
| **Sleep** | Duration charts, stage breakdown (REM, Deep, Light, Awake), multi-session days |
| **Steps** | Daily counts, distance, calories, activity heatmap |
| **Exercise** | Workout history with duration, calories, heart rate |
| **Blood Pressure** | Systolic/diastolic tracking and trends |
| **Weight** | Weight history with body fat and muscle mass |

## Quick Start

### 1. Export Your Data

1. Open **Samsung Health** app on your phone
2. Go to **Settings** → **Download personal data**
3. Wait for email with download link
4. Download and extract the archive

### 2. Setup

```bash
# Clone the repository
git clone https://github.com/user/samsung-health-dashboard.git
cd samsung-health-dashboard

# Copy your exported data
cp -r ~/Downloads/samsunghealth_*/* ./import/

# Install dependencies
npm install

# Start the app
npm run dev
```

### 3. Open

```
http://localhost:5173
```

Data is automatically imported on first launch.

## Screenshots

<details>
<summary>📊 Dashboard</summary>
<img src="screenshots/dashboard.png" alt="Dashboard" width="800">
</details>

<details>
<summary>❤️ Heart Rate</summary>
<img src="screenshots/heart-rate.png" alt="Heart Rate" width="800">
</details>

<details>
<summary>😴 Sleep Analysis</summary>
<img src="screenshots/sleep.png" alt="Sleep" width="800">
</details>

<details>
<summary>🚶 Steps & Activity</summary>
<img src="screenshots/steps.png" alt="Steps" width="800">
</details>

## Updating Data

1. Download new export from Samsung Health
2. Place files in `import/` folder
3. Click **Sync Data** in the UI

Only new records are added (deduplicated by UUID).

## Tech Stack

- **Backend**: NestJS + TypeORM + SQLite
- **Frontend**: React 18 + TypeScript + Tailwind CSS
- **Charts**: Chart.js + react-chartjs-2
- **Data Fetching**: TanStack Query

## Project Structure

```
samsung-health-dashboard/
├── backend/                 # NestJS API
│   ├── src/modules/        # heart-rate, sleep, steps, exercise...
│   └── data.sqlite         # SQLite database
├── frontend/               # React app
│   ├── src/pages/         # Dashboard, HeartRate, Sleep, Steps...
│   └── src/components/    # Charts, StatCard, Layout
├── import/                 # Place CSV exports here
└── screenshots/            # App screenshots
```

## API

<details>
<summary>View all endpoints</summary>

### Import
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/import/status` | Database record counts |
| POST | `/api/import/sync` | Import new records |
| POST | `/api/import/full` | Full reimport |

### Heart Rate
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/heart-rate?from=&to=` | Raw data |
| GET | `/api/heart-rate/daily` | Daily aggregates |
| GET | `/api/heart-rate/stats` | Statistics with zones |

### Sleep
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/sleep/daily` | Daily aggregated |
| GET | `/api/sleep/sessions` | Individual sessions |
| GET | `/api/sleep/date/:date` | Sessions for date |
| GET | `/api/sleep/:id/stages` | Sleep stages |
| GET | `/api/sleep/stats` | Statistics |

### Steps
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/steps/daily` | Daily records |
| GET | `/api/steps/stats` | Statistics |
| GET | `/api/steps/heatmap` | Yearly heatmap |

### Exercise
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/exercise?type=` | Exercise list |
| GET | `/api/exercise/stats` | Stats by type |
| GET | `/api/exercise/recent` | Recent workouts |

### Blood Pressure & Weight
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/blood-pressure` | BP records |
| GET | `/api/blood-pressure/stats` | BP statistics |
| GET | `/api/weight` | Weight records |
| GET | `/api/weight/stats` | Weight statistics |

</details>

## Development

```bash
# Backend (watch mode)
cd backend && npm run start:dev

# Frontend (dev server)
cd frontend && npm run dev

# Build for production
npm run build
```

## Privacy

All data stays on your machine. No external servers, no tracking.

## License

MIT

---

<p align="center">
  Built with <a href="https://claude.ai/claude-code">Claude Code</a>
</p>
