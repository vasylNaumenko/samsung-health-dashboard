import { useQuery } from '@tanstack/react-query';
import { getDashboardWeek, getDashboardTrends } from '../api/client';
import StatCard from '../components/dashboard/StatCard';
import ChartCard from '../components/dashboard/ChartCard';
import LineChart from '../components/charts/LineChart';
import BarChart from '../components/charts/BarChart';

export default function Dashboard() {
  const { data: summary, isLoading: summaryLoading } = useQuery({
    queryKey: ['dashboard-week'],
    queryFn: getDashboardWeek,
  });

  const { data: trends, isLoading: trendsLoading } = useQuery({
    queryKey: ['dashboard-trends'],
    queryFn: getDashboardTrends,
  });

  if (summaryLoading || trendsLoading) {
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

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Dashboard</h2>
      <p className="text-gray-400">Last 7 days overview</p>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Avg Heart Rate"
          value={`${summary?.heartRate?.avg || 0} bpm`}
          subtitle={`${summary?.heartRate?.min || 0} - ${summary?.heartRate?.max || 0} bpm range`}
        />
        <StatCard
          title="Avg Sleep"
          value={formatDuration(summary?.sleep?.avgDuration || 0)}
          subtitle={`Score: ${summary?.sleep?.avgScore || 0}`}
        />
        <StatCard
          title="Total Steps"
          value={(summary?.steps?.totalSteps || 0).toLocaleString()}
          subtitle={`${summary?.steps?.avgSteps || 0} avg/day`}
        />
        <StatCard
          title="Workouts"
          value={summary?.exercise?.totalWorkouts || 0}
          subtitle={`${summary?.exercise?.totalCalories || 0} kcal burned`}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {trends?.heartRateDaily && trends.heartRateDaily.length > 0 && (
          <ChartCard title="Heart Rate Trend">
            <LineChart
              labels={trends.heartRateDaily.map((d) => {
                const date = new Date(d.date);
                return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
              })}
              datasets={[
                {
                  label: 'Avg Heart Rate',
                  data: trends.heartRateDaily.map((d) => Math.round(d.avg)),
                  borderColor: '#ef4444',
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  fill: true,
                },
              ]}
              yAxisLabel="BPM"
            />
          </ChartCard>
        )}

        {trends?.stepsWeekly && trends.stepsWeekly.length > 0 && (
          <ChartCard title="Weekly Steps">
            <BarChart
              labels={trends.stepsWeekly.map((w) => `Week ${w.week.split('-')[1]}`)}
              datasets={[
                {
                  label: 'Avg Daily Steps',
                  data: trends.stepsWeekly.map((w) => Math.round(w.avgSteps)),
                  backgroundColor: '#3b82f6',
                },
              ]}
              yAxisLabel="Steps"
            />
          </ChartCard>
        )}

        {trends?.sleepWeekly && trends.sleepWeekly.length > 0 && (
          <ChartCard title="Sleep Duration Trend">
            <BarChart
              labels={trends.sleepWeekly.map((w) => `Week ${w.week.split('-')[1]}`)}
              datasets={[
                {
                  label: 'Avg Sleep (hours)',
                  data: trends.sleepWeekly.map((w) => Math.round(w.avgDuration / 60 * 10) / 10),
                  backgroundColor: '#8b5cf6',
                },
              ]}
              yAxisLabel="Hours"
            />
          </ChartCard>
        )}

        {/* Recent Exercises */}
        {trends?.recentExercises && trends.recentExercises.length > 0 && (
          <div className="bg-gray-800 rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4">Recent Workouts</h3>
            <div className="space-y-3">
              {trends.recentExercises.map((ex) => (
                <div
                  key={ex.datauuid}
                  className="flex items-center justify-between py-3 border-b border-gray-700 last:border-0"
                >
                  <div>
                    <p className="font-medium">{ex.exerciseTypeName}</p>
                    <p className="text-sm text-gray-400">
                      {new Date(ex.startTime).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{ex.durationMinutes} min</p>
                    <p className="text-sm text-gray-400">
                      {ex.calories ? `${Math.round(ex.calories)} kcal` : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Additional Stats */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {summary.bloodPressure?.count > 0 && (
            <StatCard
              title="Blood Pressure"
              value={`${summary.bloodPressure.avgSystolic}/${summary.bloodPressure.avgDiastolic}`}
              subtitle="mmHg average"
            />
          )}
          {summary.weight?.latestWeight && (
            <StatCard
              title="Weight"
              value={`${summary.weight.latestWeight} kg`}
              subtitle={
                summary.weight.weightChange !== 0
                  ? `${summary.weight.weightChange > 0 ? '+' : ''}${summary.weight.weightChange} kg total`
                  : undefined
              }
              trend={summary.weight.weightChange < 0 ? 'down' : summary.weight.weightChange > 0 ? 'up' : 'neutral'}
            />
          )}
          <StatCard
            title="Goal Completion"
            value={`${summary.steps?.goalPercentage || 0}%`}
            subtitle={`${summary.steps?.goalDays || 0} days reached 10K steps`}
          />
        </div>
      )}
    </div>
  );
}
