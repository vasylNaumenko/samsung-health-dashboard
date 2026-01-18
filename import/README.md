# Import Folder

Place your Samsung Health export data here.

## How to Export Data from Samsung Health

1. Open **Samsung Health** app on your phone
2. Go to **Settings** (gear icon)
3. Select **Download personal data**
4. Wait for email with download link (may take a few hours)
5. Download and extract the ZIP archive
6. Copy all CSV files to this folder:

```bash
cp -r ~/Downloads/samsunghealth_*/* ./import/
```

## Expected Files

The importer looks for these CSV files:

| File | Description |
|------|-------------|
| `com.samsung.shealth.tracker.heart_rate.*.csv` | Heart rate measurements |
| `com.samsung.shealth.sleep.*.csv` | Sleep sessions |
| `com.samsung.shealth.sleep_stage.*.csv` | Sleep stages (REM, Deep, Light) |
| `com.samsung.shealth.exercise.*.csv` | Workouts and exercises |
| `com.samsung.shealth.step_daily_trend.*.csv` | Daily step counts |
| `com.samsung.health.blood_pressure.*.csv` | Blood pressure readings |
| `com.samsung.health.weight.*.csv` | Weight measurements |

## Privacy Note

This folder is gitignored. Your health data will not be committed to the repository.
