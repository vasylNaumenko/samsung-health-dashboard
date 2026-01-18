import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getSleepDaily, getSleepStats, getSleepByDate, getSleepStages } from '../api/client';
import StatCard from '../components/dashboard/StatCard';
import BarChart from '../components/charts/BarChart';
import SleepStagesChart from '../components/charts/SleepStagesChart';

export default function Sleep() {
  const [limit, setLimit] = useState(30);
  const [page, setPage] = useState(0);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const offset = page * limit;

  // Fetch daily aggregated sleep data
  const { data: dailyData, isLoading: dailyLoading } = useQuery({
    queryKey: ['sleep-daily', limit, offset],
    queryFn: () => getSleepDaily(limit, offset),
  });

  // Fetch ALL daily data to get total count
  const { data: allDailyData } = useQuery({
    queryKey: ['sleep-daily-all'],
    queryFn: () => getSleepDaily(),
  });

  // Fetch stats for current page
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['sleep-stats', limit, offset],
    queryFn: () => getSleepStats(limit, offset),
  });

  // Fetch sessions for selected date
  const { data: selectedSessions } = useQuery({
    queryKey: ['sleep-sessions', selectedDate],
    queryFn: () => getSleepByDate(selectedDate!),
    enabled: !!selectedDate,
  });

  // Fetch stages for first session of selected date
  const firstSession = selectedSessions?.[0];
  const { data: stages } = useQuery({
    queryKey: ['sleep-stages', firstSession?.datauuid],
    queryFn: () => getSleepStages(firstSession!.datauuid),
    enabled: !!firstSession,
  });

  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(0);
  };

  const totalDays = allDailyData?.length || 0;
  const maxPage = Math.max(0, Math.ceil(totalDays / limit) - 1);

  if (dailyLoading || statsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">Loading...</div>
      </div>
    );
  }

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const formatTime = (date: string) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  };

  const formatShortDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Chart data is already sorted by date DESC from backend, reverse for chronological chart
  const chartData = dailyData?.slice().reverse() || [];

  // Calculate date range
  const dateRange = chartData.length > 0
    ? `${formatShortDate(chartData[0].date)} - ${formatShortDate(chartData[chartData.length - 1].date)}`
    : '';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Sleep</h2>
          <p className="text-gray-400">
            {dailyData?.length || 0} days {dateRange && `(${dateRange})`} | {totalDays} total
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
            <option value={7}>7 days</option>
            <option value={30}>30 days</option>
            <option value={90}>90 days</option>
            <option value={365}>365 days</option>
          </select>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          title="Average Duration"
          value={formatDuration(stats?.avgDuration || 0)}
        />
        <StatCard
          title="Average Score"
          value={stats?.avgScore || 0}
          subtitle="out of 100"
        />
        <StatCard
          title="Average Efficiency"
          value={`${stats?.avgEfficiency || 0}%`}
        />
        <StatCard
          title="Total Days"
          value={stats?.daysCount || 0}
          subtitle={`${stats?.sessionsCount || 0} sessions`}
        />
      </div>

      {/* Sleep Duration Chart */}
      {chartData.length > 0 && (
        <div className="space-y-4">
          {/* Stats Bar */}
          <div className="bg-gray-700 rounded-lg p-4 flex items-center justify-between">
            <div className="text-sm text-gray-300">
              {hoverIndex !== null && chartData[hoverIndex]
                ? new Date(chartData[hoverIndex].date).toLocaleDateString('en-US', {
                    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
                  }) + (chartData[hoverIndex].sessionsCount > 1 ? ` (${chartData[hoverIndex].sessionsCount} sessions)` : '')
                : `${chartData.length} days total`}
            </div>
            <div className="flex gap-6">
              <div className="text-center">
                <div className="text-lg font-bold text-blue-400">
                  {hoverIndex !== null && chartData[hoverIndex]
                    ? formatDuration(chartData[hoverIndex].totalDuration)
                    : formatDuration(stats?.totalDuration || 0)}
                </div>
                <div className="text-xs text-gray-400">{hoverIndex !== null ? 'duration' : 'total sleep'}</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-purple-400">
                  {hoverIndex !== null && chartData[hoverIndex]
                    ? chartData[hoverIndex].avgScore || '-'
                    : stats?.avgScore || 0}
                </div>
                <div className="text-xs text-gray-400">{hoverIndex !== null ? 'score' : 'avg score'}</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-green-400">
                  {hoverIndex !== null && chartData[hoverIndex]
                    ? `${chartData[hoverIndex].avgEfficiency}%`
                    : `${stats?.avgEfficiency || 0}%`}
                </div>
                <div className="text-xs text-gray-400">{hoverIndex !== null ? 'efficiency' : 'avg efficiency'}</div>
              </div>
            </div>
          </div>

          <div className="bg-gray-800 rounded-xl p-6">
            <div className="mb-4">
              <h3 className="text-lg font-semibold">Sleep Duration by Day</h3>
              <p className="text-sm text-gray-400">{chartData.length} days ({stats?.sessionsCount || 0} sessions)</p>
            </div>
            <div className="h-64">
              <BarChart
                labels={chartData.map((d) => {
                  const date = new Date(d.date);
                  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                })}
                datasets={[
                  {
                    label: 'Light',
                    data: chartData.map((d) => d.totalLight / 60),
                    backgroundColor: '#60a5fa',
                  },
                  {
                    label: 'Deep',
                    data: chartData.map((d) => d.totalDeep / 60),
                    backgroundColor: '#3b82f6',
                  },
                  {
                    label: 'REM',
                    data: chartData.map((d) => d.totalRem / 60),
                    backgroundColor: '#8b5cf6',
                  },
                ]}
                yAxisLabel="Hours"
                stacked
                onHover={setHoverIndex}
                onBarClick={(index) => setSelectedDate(chartData[index].date)}
                highlightIndex={hoverIndex}
              />
            </div>
          </div>
        </div>
      )}

      {/* Sleep Records List */}
      <div className="bg-gray-800 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Daily Summary</h3>
          <span className="text-sm text-gray-400">{dailyData?.length || 0} days</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
          {dailyData?.map((day) => (
            <div
              key={day.date}
              className={`flex items-center justify-between py-2 px-3 rounded-lg cursor-pointer transition-colors ${
                selectedDate === day.date
                  ? 'bg-blue-900/50 border border-blue-600'
                  : 'bg-gray-700/50 hover:bg-gray-700'
              }`}
              onClick={() => setSelectedDate(day.date)}
            >
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">
                  {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </p>
                <p className="text-xs text-gray-400">
                  {day.sessionsCount > 1 ? `${day.sessionsCount} sessions` : '1 session'}
                </p>
              </div>
              <div className="text-right ml-2 flex-shrink-0">
                <p className="text-sm font-medium">{formatDuration(day.totalDuration)}</p>
                {day.avgScore > 0 && (
                  <p className="text-xs text-gray-400">{day.avgScore}pt</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sessions for Selected Date */}
      {selectedDate && selectedSessions && selectedSessions.length > 0 && (
        <div className="bg-gray-800 rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4">
            Sessions - {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </h3>
          <div className="space-y-3">
            {selectedSessions.map((session) => (
              <div key={session.datauuid} className="bg-gray-700/50 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">
                    {formatTime(session.startTime)} - {formatTime(session.endTime)}
                  </span>
                  <span className="text-sm">{formatDuration(session.duration)}</span>
                </div>
                <div className="flex gap-4 text-xs text-gray-400">
                  {session.sleepScore && <span>Score: {session.sleepScore}</span>}
                  {session.efficiency && <span>Efficiency: {session.efficiency}%</span>}
                  {session.deepDuration && <span>Deep: {Math.round(session.deepDuration)}m</span>}
                  {session.remDuration && <span>REM: {Math.round(session.remDuration)}m</span>}
                </div>
              </div>
            ))}
          </div>

          {/* Stages for first session */}
          {stages && stages.length > 0 && firstSession && (
            <div className="mt-4 pt-4 border-t border-gray-700">
              <h4 className="text-sm font-medium mb-3">Sleep Stages</h4>
              <SleepStagesChart
                stages={stages}
                sessionStart={firstSession.startTime}
                sessionEnd={firstSession.endTime}
              />
            </div>
          )}
        </div>
      )}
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
