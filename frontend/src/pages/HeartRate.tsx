import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getHeartRateStats, getHeartRateDaily } from '../api/client';
import StatCard from '../components/dashboard/StatCard';
import LineChart from '../components/charts/LineChart';
import DoughnutChart from '../components/charts/DoughnutChart';

export default function HeartRate() {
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

  // Fetch stats for the selected period window
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['heart-rate-stats', days, periodOffset],
    queryFn: () => getHeartRateStats(fromStr, toStr),
  });

  // Fetch daily data for the selected period window
  const { data: daily, isLoading: dailyLoading } = useQuery({
    queryKey: ['heart-rate-daily', days, periodOffset],
    queryFn: () => getHeartRateDaily(fromStr, toStr),
  });

  // Fetch ALL daily records to get total count and date boundaries
  const { data: allDailyRecords } = useQuery({
    queryKey: ['heart-rate-daily-all'],
    queryFn: () => getHeartRateDaily(),
  });

  // Reset period offset when days filter changes
  useEffect(() => {
    setPeriodOffset(0);
  }, [days]);

  if (statsLoading || dailyLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">Loading...</div>
      </div>
    );
  }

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
  const totalRecords = allDailyRecords?.length || 0;
  const allDataRange = allDailyRecords && allDailyRecords.length > 0
    ? `${formatDate(allDailyRecords[allDailyRecords.length - 1].date)} - ${formatDate(allDailyRecords[0].date)}`
    : '';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Heart Rate</h2>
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
          title="Average"
          value={`${stats?.avg || 0} bpm`}
        />
        <StatCard
          title="Minimum"
          value={`${stats?.min || 0} bpm`}
        />
        <StatCard
          title="Maximum"
          value={`${stats?.max || 0} bpm`}
        />
        <StatCard
          title="Measurements"
          value={(stats?.count || 0).toLocaleString()}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {daily && daily.length > 0 && (
          <div className="bg-gray-800 rounded-xl p-6 lg:col-span-2">
            <div className="mb-4">
              <h3 className="text-lg font-semibold">Daily Average Heart Rate</h3>
              <p className="text-sm text-gray-400">{daily.length} records</p>
            </div>
            <div className="h-64">
              <LineChart
                labels={daily.map((d) => {
                  const date = new Date(d.date);
                  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                })}
                datasets={[
                  {
                    label: 'Average',
                    data: daily.map((d) => Math.round(d.avg)),
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    fill: true,
                  },
                  {
                    label: 'Min',
                    data: daily.map((d) => Math.round(d.min)),
                    borderColor: '#22c55e',
                  },
                  {
                    label: 'Max',
                    data: daily.map((d) => Math.round(d.max)),
                    borderColor: '#f97316',
                  },
                ]}
                yAxisLabel="BPM"
              />
            </div>
          </div>
        )}

        {stats?.zones && (
          <div className="bg-gray-800 rounded-xl p-6">
            <div className="mb-4">
              <h3 className="text-lg font-semibold">Heart Rate Zones</h3>
            </div>
            <div className="h-64">
              <DoughnutChart
                labels={['Rest (<60)', 'Light (60-100)', 'Moderate (100-140)', 'Vigorous (140-170)', 'Peak (>170)']}
                data={[
                  stats.zones.rest,
                  stats.zones.light,
                  stats.zones.moderate,
                  stats.zones.vigorous,
                  stats.zones.peak,
                ]}
                colors={['#6b7280', '#22c55e', '#3b82f6', '#f97316', '#ef4444']}
              />
            </div>
          </div>
        )}
      </div>

      {/* Zone Details */}
      {stats?.zones && (
        <div className="bg-gray-800 rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4">Zone Details</h3>
          <div className="space-y-4">
            {[
              { name: 'Rest', range: '<60 bpm', color: 'bg-gray-500', count: stats.zones.rest },
              { name: 'Light', range: '60-100 bpm', color: 'bg-green-500', count: stats.zones.light },
              { name: 'Moderate', range: '100-140 bpm', color: 'bg-blue-500', count: stats.zones.moderate },
              { name: 'Vigorous', range: '140-170 bpm', color: 'bg-orange-500', count: stats.zones.vigorous },
              { name: 'Peak', range: '>170 bpm', color: 'bg-red-500', count: stats.zones.peak },
            ].map((zone) => {
              const total = stats.count || 1;
              const percentage = Math.round((zone.count / total) * 100);
              return (
                <div key={zone.name} className="flex items-center gap-4">
                  <div className={`w-3 h-3 rounded-full ${zone.color}`} />
                  <div className="flex-1">
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium">{zone.name}</span>
                      <span className="text-sm text-gray-400">{zone.range}</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${zone.color}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                      {zone.count.toLocaleString()} measurements ({percentage}%)
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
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
