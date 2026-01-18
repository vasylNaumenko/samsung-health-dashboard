import { useMemo } from 'react';

interface SleepStage {
  startTime: string;
  endTime: string;
  stage: number;
}

interface SleepStagesChartProps {
  stages: SleepStage[];
  sessionStart: string;
  sessionEnd: string;
}

const STAGE_NAMES: Record<number, string> = {
  40001: 'Awake',
  40002: 'Light',
  40003: 'Deep',
  40004: 'REM',
};

const STAGE_COLORS: Record<number, string> = {
  40001: '#ef4444',
  40002: '#60a5fa',
  40003: '#3b82f6',
  40004: '#8b5cf6',
};

// Order stages from top to bottom (Awake at top, Deep at bottom)
const STAGE_ORDER = [40001, 40004, 40002, 40003];

export default function SleepStagesChart({ stages, sessionStart, sessionEnd }: SleepStagesChartProps) {
  const chartData = useMemo(() => {
    if (!stages.length) return null;

    const start = new Date(sessionStart).getTime();
    const end = new Date(sessionEnd).getTime();
    const totalDuration = end - start;

    // Calculate segments with positions
    const segments = stages.map((stage) => {
      const stageStart = new Date(stage.startTime).getTime();
      const stageEnd = new Date(stage.endTime).getTime();
      const left = ((stageStart - start) / totalDuration) * 100;
      const width = ((stageEnd - stageStart) / totalDuration) * 100;
      const duration = Math.round((stageEnd - stageStart) / 60000);

      return {
        stage: stage.stage,
        left,
        width,
        duration,
        startTime: stage.startTime,
      };
    });

    // Calculate stage totals
    const totals: Record<number, number> = {};
    stages.forEach((stage) => {
      const duration = Math.round(
        (new Date(stage.endTime).getTime() - new Date(stage.startTime).getTime()) / 60000
      );
      totals[stage.stage] = (totals[stage.stage] || 0) + duration;
    });

    // Generate time labels
    const labels: { time: string; left: number }[] = [];
    const startDate = new Date(sessionStart);
    const endDate = new Date(sessionEnd);

    // Round to nearest hour for start
    const firstHour = new Date(startDate);
    firstHour.setMinutes(0, 0, 0);
    if (firstHour < startDate) {
      firstHour.setHours(firstHour.getHours() + 1);
    }

    for (let t = firstHour.getTime(); t < endDate.getTime(); t += 3600000) {
      const left = ((t - start) / totalDuration) * 100;
      if (left >= 0 && left <= 100) {
        labels.push({
          time: new Date(t).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
          left,
        });
      }
    }

    return { segments, totals, labels, totalDuration: Math.round(totalDuration / 60000) };
  }, [stages, sessionStart, sessionEnd]);

  if (!chartData) {
    return <div className="text-gray-400 text-sm">No stage data available</div>;
  }

  const formatTime = (date: string) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  };

  return (
    <div className="space-y-4">
      {/* Timeline Chart */}
      <div className="relative">
        {/* Stage rows */}
        <div className="space-y-1">
          {STAGE_ORDER.map((stageCode) => (
            <div key={stageCode} className="flex items-center gap-2">
              <span className="w-12 text-xs text-gray-400 text-right">
                {STAGE_NAMES[stageCode]}
              </span>
              <div className="flex-1 h-6 bg-gray-700/50 rounded relative overflow-hidden">
                {chartData.segments
                  .filter((s) => s.stage === stageCode)
                  .map((segment, i) => (
                    <div
                      key={i}
                      className="absolute top-0 h-full rounded transition-opacity hover:opacity-80"
                      style={{
                        left: `${segment.left}%`,
                        width: `${Math.max(segment.width, 0.5)}%`,
                        backgroundColor: STAGE_COLORS[segment.stage],
                      }}
                      title={`${formatTime(segment.startTime)} - ${segment.duration}m`}
                    />
                  ))}
              </div>
            </div>
          ))}
        </div>

        {/* Time labels */}
        <div className="relative h-6 mt-2 ml-14">
          {chartData.labels.map((label, i) => (
            <span
              key={i}
              className="absolute text-xs text-gray-500 transform -translate-x-1/2"
              style={{ left: `${label.left}%` }}
            >
              {label.time}
            </span>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="flex gap-4 flex-wrap">
        {STAGE_ORDER.map((stageCode) => {
          const duration = chartData.totals[stageCode] || 0;
          const percentage = Math.round((duration / chartData.totalDuration) * 100);
          return (
            <div key={stageCode} className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded"
                style={{ backgroundColor: STAGE_COLORS[stageCode] }}
              />
              <span className="text-sm text-gray-300">
                {STAGE_NAMES[stageCode]}: {duration}m ({percentage}%)
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
