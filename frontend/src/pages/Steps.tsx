import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getStepsDaily, getStepsStats } from '../api/client';
import StatCard from '../components/dashboard/StatCard';
import BarChart from '../components/charts/BarChart';

export default function Steps() {
  const [limit, setLimit] = useState(30);
  const [page, setPage] = useState(0);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const offset = page * limit;

  // Fetch steps with limit and offset
  const { data: stepsDaily, isLoading: dailyLoading } = useQuery({
    queryKey: ['steps-daily', limit, offset],
    queryFn: () => getStepsDaily(limit, offset),
  });

  // Fetch ALL steps records to get total count
  const { data: allStepsRecords } = useQuery({
    queryKey: ['steps-daily-all'],
    queryFn: () => getStepsDaily(),
  });

  // Fetch stats for current page
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['steps-stats', limit, offset],
    queryFn: () => getStepsStats(limit, offset),
  });

  // Reset page when limit changes
  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(0);
  };

  const totalRecords = allStepsRecords?.length || 0;
  const maxPage = Math.max(0, Math.ceil(totalRecords / limit) - 1);

  if (dailyLoading || statsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">Loading...</div>
      </div>
    );
  }

  // Sort daily data chronologically
  const chartData = stepsDaily?.slice().reverse() || [];
  const goal = 10000;

  // Calculate heatmap thresholds from actual data
  const stepCounts = chartData.map(d => d.stepCount).filter(s => s > 0);
  const minSteps = Math.min(...stepCounts) || 0;
  const maxSteps = Math.max(...stepCounts) || 10000;
  const range = maxSteps - minSteps;
  const heatmapThresholds = [
    minSteps,
    minSteps + range * 0.25,
    minSteps + range * 0.5,
    minSteps + range * 0.75,
    maxSteps,
  ];

  // Format dates
  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Calculate date range from current records
  const dateRange = stepsDaily && stepsDaily.length > 0
    ? `${formatDate(stepsDaily[stepsDaily.length - 1].date)} - ${formatDate(stepsDaily[0].date)}`
    : '';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Steps & Activity</h2>
          <p className="text-gray-400">
            {stepsDaily?.length || 0} records {dateRange && `(${dateRange})`} | {totalRecords} total
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage(p => p + 1)}
              disabled={page >= maxPage}
              className="p-2 rounded-lg bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
              title="Older records"
            >
              <ChevronLeftIcon className="w-5 h-5" />
            </button>
            <button
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
              className="p-2 rounded-lg bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
              title="Newer records"
            >
              <ChevronRightIcon className="w-5 h-5" />
            </button>
          </div>
          <select
            value={limit}
            onChange={(e) => handleLimitChange(Number(e.target.value))}
            className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white"
          >
            <option value={7}>7 records</option>
            <option value={30}>30 records</option>
            <option value={90}>90 records</option>
            <option value={365}>365 records</option>
          </select>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          title="Daily Average"
          value={(stats?.avgSteps || 0).toLocaleString()}
          subtitle="steps/day"
        />
        <StatCard
          title="Best Day"
          value={(stats?.maxSteps || 0).toLocaleString()}
          subtitle="steps"
        />
        <StatCard
          title="Total Distance"
          value={`${stats?.totalDistanceKm || 0} km`}
        />
        <StatCard
          title="Goal Achievement"
          value={`${stats?.goalPercentage || 0}%`}
          subtitle={`${stats?.goalDays || 0} days reached 10K`}
        />
      </div>

      {/* Daily Charts - synced zoom via syncId */}
      {chartData.length > 0 && (
        <div className="space-y-6">
          {/* Stats Bar - always visible */}
          <div className="bg-gray-700 rounded-lg p-4 flex items-center justify-between">
            <div className="text-sm text-gray-300">
              {hoverIndex !== null && chartData[hoverIndex]
                ? new Date(chartData[hoverIndex].date).toLocaleDateString('en-US', {
                    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
                  })
                : `${stepsDaily?.length || 0} days total`}
            </div>
            <div className="flex gap-6">
              <div className="text-center">
                <div className="text-lg font-bold text-blue-400">
                  {hoverIndex !== null && chartData[hoverIndex]
                    ? chartData[hoverIndex].stepCount.toLocaleString()
                    : (stats?.totalSteps || 0).toLocaleString()}
                </div>
                <div className="text-xs text-gray-400">steps</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-purple-400">
                  {hoverIndex !== null && chartData[hoverIndex]
                    ? `${chartData[hoverIndex].distance ? (chartData[hoverIndex].distance! / 1000).toFixed(2) : '0'} km`
                    : `${stats?.totalDistanceKm || 0} km`}
                </div>
                <div className="text-xs text-gray-400">{hoverIndex !== null ? 'distance' : 'total'}</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-orange-400">
                  {hoverIndex !== null && chartData[hoverIndex]
                    ? `${chartData[hoverIndex].calories ? Math.round(chartData[hoverIndex].calories!) : '0'} kcal`
                    : `${stats?.totalCalories || 0} kcal`}
                </div>
                <div className="text-xs text-gray-400">{hoverIndex !== null ? 'calories' : 'total'}</div>
              </div>
            </div>
          </div>

          {/* Steps Chart */}
          <div className="bg-gray-800 rounded-xl p-6">
            <div className="mb-4">
              <h3 className="text-lg font-semibold">Daily Steps</h3>
              <p className="text-sm text-gray-400">{stepsDaily?.length || 0} records</p>
            </div>
            <div className="h-48">
              <BarChart
                labels={chartData.map((d) =>
                  new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                )}
                datasets={[
                  {
                    label: 'Steps',
                    data: chartData.map((d) => d.stepCount),
                    backgroundColor: chartData.map((d) =>
                      d.stepCount >= goal ? '#22c55e' : '#3b82f6'
                    ),
                  },
                ]}
                yAxisLabel="Steps"
                onHover={setHoverIndex}
                onBarClick={setSelectedIndex}
                highlightIndex={hoverIndex}
              />
            </div>
          </div>

          {/* Distance Chart */}
          <div className="bg-gray-800 rounded-xl p-6">
            <div className="mb-4">
              <h3 className="text-lg font-semibold">Daily Distance</h3>
            </div>
            <div className="h-48">
              <BarChart
                labels={chartData.map((d) =>
                  new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                )}
                datasets={[
                  {
                    label: 'Distance',
                    data: chartData.map((d) => d.distance ? +(d.distance / 1000).toFixed(2) : 0),
                    backgroundColor: '#8b5cf6',
                  },
                ]}
                yAxisLabel="km"
                onHover={setHoverIndex}
                onBarClick={setSelectedIndex}
                highlightIndex={hoverIndex}
              />
            </div>
          </div>

          {/* Calories Chart */}
          <div className="bg-gray-800 rounded-xl p-6">
            <div className="mb-4">
              <h3 className="text-lg font-semibold">Daily Calories</h3>
            </div>
            <div className="h-48">
              <BarChart
                labels={chartData.map((d) =>
                  new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                )}
                datasets={[
                  {
                    label: 'Calories',
                    data: chartData.map((d) => d.calories ? Math.round(d.calories) : 0),
                    backgroundColor: '#f97316',
                  },
                ]}
                yAxisLabel="kcal"
                onHover={setHoverIndex}
                onBarClick={setSelectedIndex}
                highlightIndex={hoverIndex}
              />
            </div>
          </div>
        </div>
      )}

      {/* Activity Heatmap */}
      {chartData.length > 0 && (
        <div className="bg-gray-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Activity Heatmap</h3>
            <span className="text-sm text-gray-400">{chartData.length} days</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {chartData.map((day, i) => (
              <div
                key={i}
                className={`w-4 h-4 rounded-sm cursor-pointer hover:ring-1 hover:ring-white ${selectedIndex === i ? 'ring-2 ring-blue-500' : ''}`}
                style={{ backgroundColor: getHeatmapColorCalibrated(day.stepCount, heatmapThresholds) }}
                title={`${new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}: ${day.stepCount.toLocaleString()} steps`}
                onMouseEnter={() => setHoverIndex(i)}
                onMouseLeave={() => setHoverIndex(null)}
                onClick={() => setSelectedIndex(i)}
              />
            ))}
          </div>
          {/* Legend */}
          <div className="flex items-center gap-2 mt-4">
            <span className="text-xs text-gray-400">{Math.round(heatmapThresholds[0]).toLocaleString()}</span>
            {heatmapThresholds.map((val, i) => (
              <div
                key={i}
                className="w-4 h-4 rounded-sm"
                style={{ backgroundColor: getHeatmapColorCalibrated(val, heatmapThresholds) }}
              />
            ))}
            <span className="text-xs text-gray-400">{Math.round(heatmapThresholds[4]).toLocaleString()}</span>
          </div>
        </div>
      )}

      {/* Daily Records Table */}
      <div className="bg-gray-800 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Daily Records</h3>
          <span className="text-sm text-gray-400">{stepsDaily?.length || 0} records</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-gray-400 border-b border-gray-700">
                <th className="pb-3">Date</th>
                <th className="pb-3 text-right">Steps</th>
                <th className="pb-3 text-right">Distance</th>
                <th className="pb-3 text-right">Calories</th>
                <th className="pb-3 text-right">Goal</th>
              </tr>
            </thead>
            <tbody>
              {stepsDaily?.map((day, i) => {
                const chartIndex = (stepsDaily?.length || 0) - 1 - i;
                const isSelected = selectedIndex === chartIndex;
                return (
                  <tr
                    key={day.id}
                    className={`border-b border-gray-700/50 cursor-pointer transition-colors ${
                      isSelected ? 'bg-blue-900/50' : 'hover:bg-gray-700/50'
                    }`}
                    onClick={() => setSelectedIndex(chartIndex)}
                  >
                    <td className="py-3">
                      {new Date(day.date).toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                    <td className="py-3 text-right font-medium">
                      {day.stepCount.toLocaleString()}
                    </td>
                    <td className="py-3 text-right text-gray-400">
                      {day.distance ? `${(day.distance / 1000).toFixed(1)} km` : '-'}
                    </td>
                    <td className="py-3 text-right text-gray-400">
                      {day.calories ? `${Math.round(day.calories)} kcal` : '-'}
                    </td>
                    <td className="py-3 text-right">
                      {day.stepCount >= goal ? (
                        <span className="text-green-400">Reached</span>
                      ) : (
                        <span className="text-gray-500">
                          {Math.round((day.stepCount / goal) * 100)}%
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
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

const HEATMAP_COLORS = ['#1f2937', '#1e3a5f', '#1d4ed8', '#2563eb', '#3b82f6', '#22c55e'];

function getHeatmapColorCalibrated(steps: number, thresholds: number[]): string {
  if (steps === 0) return HEATMAP_COLORS[0];
  if (steps < thresholds[1]) return HEATMAP_COLORS[1];
  if (steps < thresholds[2]) return HEATMAP_COLORS[2];
  if (steps < thresholds[3]) return HEATMAP_COLORS[3];
  if (steps < thresholds[4]) return HEATMAP_COLORS[4];
  return HEATMAP_COLORS[5];
}
