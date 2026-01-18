import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getExercises, getExerciseStats } from '../api/client';
import StatCard from '../components/dashboard/StatCard';
import DoughnutChart from '../components/charts/DoughnutChart';
import BarChart from '../components/charts/BarChart';

export default function Exercise() {
  const [days, setDays] = useState(30);
  const [periodOffset, setPeriodOffset] = useState(0);

  // Calculate date range based on period and offset
  // Normalize to day boundaries to ensure consistent filtering
  const to = new Date();
  to.setDate(to.getDate() - periodOffset * days);
  to.setHours(23, 59, 59, 999); // End of day
  const from = new Date(to);
  from.setDate(from.getDate() - days + 1); // +1 because we want exactly 'days' days
  from.setHours(0, 0, 0, 0); // Start of day

  // Format as local time for SQLite (DB stores local time, not UTC)
  const formatLocalDate = (d: Date) => {
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${d.getMilliseconds().toString().padStart(3, '0')}`;
  };
  const fromStr = formatLocalDate(from);
  const toStr = formatLocalDate(to);

  // Fetch exercises for selected period window
  const { data: exercises, isLoading: exercisesLoading } = useQuery({
    queryKey: ['exercises', days, periodOffset],
    queryFn: () => getExercises(fromStr, toStr),
  });

  // Fetch ALL exercises to get total count and date boundaries
  const { data: allExercises } = useQuery({
    queryKey: ['exercises-all'],
    queryFn: () => getExercises(),
  });

  // Fetch stats for the selected period window
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['exercise-stats', days, periodOffset],
    queryFn: () => getExerciseStats(fromStr, toStr),
  });

  // Reset period offset when days filter changes
  useEffect(() => {
    setPeriodOffset(0);
  }, [days]);

  if (exercisesLoading || statsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">Loading...</div>
      </div>
    );
  }

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}m`;
    return `${hours}h ${mins}m`;
  };

  // Format dates
  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Format period date range
  const periodRange = `${formatDate(from)} - ${formatDate(to)}`;

  // Calculate total records info
  const totalRecords = allExercises?.length || 0;
  const allDataRange = allExercises && allExercises.length > 0
    ? `${formatDate(allExercises[allExercises.length - 1].startTime)} - ${formatDate(allExercises[0].startTime)}`
    : '';

  // Colors for exercise types
  const colors = [
    '#3b82f6', '#ef4444', '#22c55e', '#f97316', '#8b5cf6',
    '#ec4899', '#14b8a6', '#f59e0b', '#6366f1', '#84cc16',
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Exercise</h2>
          <p className="text-gray-400">{periodRange} ({totalRecords} total: {allDataRange})</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPeriodOffset(o => o + 1)}
              className="p-2 rounded-lg bg-gray-700 hover:bg-gray-600"
              title="Previous period"
            >
              <ChevronLeftIcon className="w-5 h-5" />
            </button>
            <button
              onClick={() => setPeriodOffset(o => Math.max(0, o - 1))}
              disabled={periodOffset === 0}
              className="p-2 rounded-lg bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
              title="Next period"
            >
              <ChevronRightIcon className="w-5 h-5" />
            </button>
          </div>
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white"
          >
            <option value={7}>7 days</option>
            <option value={30}>30 days</option>
            <option value={90}>90 days</option>
            <option value={365}>1 year</option>
          </select>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          title="Total Workouts"
          value={stats?.totalWorkouts || 0}
        />
        <StatCard
          title="Total Duration"
          value={formatDuration(stats?.totalDurationMinutes || 0)}
        />
        <StatCard
          title="Calories Burned"
          value={`${(stats?.totalCalories || 0).toLocaleString()} kcal`}
        />
        <StatCard
          title="Distance"
          value={`${stats?.totalDistanceKm || 0} km`}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {stats?.byType && stats.byType.length > 0 && (
          <div className="bg-gray-800 rounded-xl p-6">
            <div className="mb-4">
              <h3 className="text-lg font-semibold">Workouts by Type</h3>
            </div>
            <DoughnutChart
              labels={stats.byType.map((t) => t.typeName)}
              data={stats.byType.map((t) => t.count)}
              colors={colors.slice(0, stats.byType.length)}
            />
          </div>
        )}

        {stats?.byType && stats.byType.length > 0 && (
          <div className="bg-gray-800 rounded-xl p-6">
            <div className="mb-4">
              <h3 className="text-lg font-semibold">Duration by Type</h3>
            </div>
            <div className="h-64">
              <BarChart
                labels={stats.byType.map((t) => t.typeName)}
                datasets={[
                  {
                    label: 'Minutes',
                    data: stats.byType.map((t) => t.totalDurationMinutes),
                    backgroundColor: colors.slice(0, stats.byType.length),
                  },
                ]}
                yAxisLabel="Minutes"
                enablePan={false}
              />
            </div>
          </div>
        )}
      </div>

      {/* Exercise List */}
      <div className="bg-gray-800 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Workout History</h3>
          <span className="text-sm text-gray-400">{exercises?.length || 0} workouts</span>
        </div>
        <div className="space-y-3">
          {exercises?.map((exercise) => (
            <div
              key={exercise.datauuid}
              className="flex items-center justify-between py-4 px-4 bg-gray-700/50 rounded-lg"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                  <ExerciseIcon className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-medium">{exercise.exerciseTypeName}</p>
                  <p className="text-sm text-gray-400">
                    {new Date(exercise.startTime).toLocaleDateString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                    })}
                    {' at '}
                    {new Date(exercise.startTime).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-8 text-right">
                <div>
                  <p className="font-medium">{exercise.durationMinutes} min</p>
                  <p className="text-xs text-gray-400">Duration</p>
                </div>
                {exercise.calories && (
                  <div>
                    <p className="font-medium">{Math.round(exercise.calories)} kcal</p>
                    <p className="text-xs text-gray-400">Calories</p>
                  </div>
                )}
                {exercise.avgHeartRate && (
                  <div>
                    <p className="font-medium">{Math.round(exercise.avgHeartRate)} bpm</p>
                    <p className="text-xs text-gray-400">Avg HR</p>
                  </div>
                )}
                {exercise.distance && exercise.distance > 0 && (
                  <div>
                    <p className="font-medium">{(exercise.distance / 1000).toFixed(2)} km</p>
                    <p className="text-xs text-gray-400">Distance</p>
                  </div>
                )}
              </div>
            </div>
          ))}
          {(!exercises || exercises.length === 0) && (
            <p className="text-gray-400 text-center py-8">No workouts found in this period</p>
          )}
        </div>
      </div>
    </div>
  );
}

function ChevronLeftIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
    </svg>
  );
}

function ChevronRightIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
    </svg>
  );
}

function ExerciseIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  );
}
