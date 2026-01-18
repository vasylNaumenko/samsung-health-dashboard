const API_BASE = '/api';

export class ApiError extends Error {
  constructor(
    public status: number,
    public statusText: string,
    message?: string
  ) {
    super(message || `${status} ${statusText}`);
    this.name = 'ApiError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let message: string | undefined;
    try {
      const data = await response.json();
      message = data.message || data.error;
    } catch {
      // Response is not JSON
    }
    throw new ApiError(response.status, response.statusText, message);
  }
  return response.json();
}

async function fetchApi<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`);
  return handleResponse<T>(response);
}

async function postApi<T>(endpoint: string, data?: unknown, headers?: Record<string, string>): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    body: data ? JSON.stringify(data) : undefined,
  });
  return handleResponse<T>(response);
}

// Dashboard
export const getDashboardSummary = (from?: string, to?: string) => {
  const params = new URLSearchParams();
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  return fetchApi<DashboardSummary>(`/dashboard/summary?${params}`);
};

export const getDashboardTrends = () =>
  fetchApi<DashboardTrends>('/dashboard/trends');

export const getDashboardWeek = () =>
  fetchApi<DashboardSummary>('/dashboard/week');

// Import
export const getImportStatus = () => fetchApi<ImportStatus>('/import/status');
export const syncData = () => postApi<ImportStats>('/import/sync');
export const fullImport = () => postApi<ImportStats>('/import/full', undefined, { 'X-Confirm': 'true' });

// Heart Rate
export const getHeartRate = (from?: string, to?: string) => {
  const params = new URLSearchParams();
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  return fetchApi<HeartRateRecord[]>(`/heart-rate?${params}`);
};

export const getHeartRateStats = (from?: string, to?: string) => {
  const params = new URLSearchParams();
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  return fetchApi<HeartRateStats>(`/heart-rate/stats?${params}`);
};

export const getHeartRateDaily = (from?: string, to?: string) => {
  const params = new URLSearchParams();
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  return fetchApi<DailyHeartRate[]>(`/heart-rate/daily?${params}`);
};

// Sleep
export const getSleepDaily = (limit?: number, offset?: number) => {
  const params = new URLSearchParams();
  if (limit) params.set('limit', limit.toString());
  if (offset) params.set('offset', offset.toString());
  return fetchApi<DailySleep[]>(`/sleep/daily?${params}`);
};

export const getSleepSessions = (limit?: number, offset?: number) => {
  const params = new URLSearchParams();
  if (limit) params.set('limit', limit.toString());
  if (offset) params.set('offset', offset.toString());
  return fetchApi<SleepRecord[]>(`/sleep/sessions?${params}`);
};

export const getSleepStats = (limit?: number, offset?: number) => {
  const params = new URLSearchParams();
  if (limit) params.set('limit', limit.toString());
  if (offset) params.set('offset', offset.toString());
  return fetchApi<SleepStats>(`/sleep/stats?${params}`);
};

export const getSleepByDate = (date: string) =>
  fetchApi<SleepRecord[]>(`/sleep/date/${date}`);

export const getSleepStages = (id: string) =>
  fetchApi<SleepStageRecord[]>(`/sleep/${id}/stages`);

// Exercise
export const getExercises = (from?: string, to?: string, type?: string) => {
  const params = new URLSearchParams();
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  if (type) params.set('type', type);
  return fetchApi<ExerciseRecord[]>(`/exercise?${params}`);
};

export const getExerciseStats = (from?: string, to?: string) => {
  const params = new URLSearchParams();
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  return fetchApi<ExerciseStats>(`/exercise/stats?${params}`);
};

export const getRecentExercises = (limit?: number) =>
  fetchApi<ExerciseRecord[]>(`/exercise/recent?limit=${limit || 5}`);

// Steps
export const getStepsDaily = (limit?: number, offset?: number) => {
  const params = new URLSearchParams();
  if (limit) params.set('limit', limit.toString());
  if (offset) params.set('offset', offset.toString());
  return fetchApi<StepsRecord[]>(`/steps/daily?${params}`);
};

export const getStepsStats = (limit?: number, offset?: number) => {
  const params = new URLSearchParams();
  if (limit) params.set('limit', limit.toString());
  if (offset) params.set('offset', offset.toString());
  return fetchApi<StepsStats>(`/steps/stats?${params}`);
};

export const getStepsHeatmap = (year?: number) =>
  fetchApi<HeatmapData[]>(`/steps/heatmap?year=${year || new Date().getFullYear()}`);

// Blood Pressure
export const getBloodPressure = (from?: string, to?: string) => {
  const params = new URLSearchParams();
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  return fetchApi<BloodPressureRecord[]>(`/blood-pressure?${params}`);
};

export const getBloodPressureStats = (from?: string, to?: string) => {
  const params = new URLSearchParams();
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  return fetchApi<BloodPressureStats>(`/blood-pressure/stats?${params}`);
};

// Weight
export const getWeight = (from?: string, to?: string) => {
  const params = new URLSearchParams();
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  return fetchApi<WeightRecord[]>(`/weight?${params}`);
};

export const getWeightStats = (from?: string, to?: string) => {
  const params = new URLSearchParams();
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  return fetchApi<WeightStats>(`/weight/stats?${params}`);
};

// Types
export interface ImportStatus {
  heartRate: number;
  sleep: number;
  sleepStage: number;
  exercise: number;
  steps: number;
  bloodPressure: number;
  weight: number;
  total: number;
}

export interface ImportStats {
  heartRate: number;
  sleep: number;
  sleepStage: number;
  exercise: number;
  steps: number;
  bloodPressure: number;
  weight: number;
}

export interface DashboardSummary {
  heartRate: HeartRateStats;
  sleep: SleepStats;
  exercise: ExerciseStats;
  steps: StepsStats;
  bloodPressure: BloodPressureStats;
  weight: WeightStats;
}

export interface DashboardTrends {
  heartRateDaily: DailyHeartRate[];
  sleepWeekly: WeeklySleep[];
  stepsWeekly: WeeklySteps[];
  recentExercises: ExerciseRecord[];
}

export interface HeartRateRecord {
  id: number;
  timestamp: string;
  heartRate: number;
  min: number | null;
  max: number | null;
}

export interface HeartRateStats {
  avg: number;
  min: number;
  max: number;
  count: number;
  zones: {
    rest: number;
    light: number;
    moderate: number;
    vigorous: number;
    peak: number;
  };
}

export interface DailyHeartRate {
  date: string;
  avg: number;
  min: number;
  max: number;
  count: number;
}

export interface SleepRecord {
  id: number;
  startTime: string;
  endTime: string;
  duration: number;
  sleepScore: number | null;
  efficiency: number | null;
  lightDuration: number | null;
  deepDuration: number | null;
  remDuration: number | null;
  awakeDuration: number | null;
  datauuid: string;
}

export interface SleepStageRecord {
  id: number;
  sleepId: string;
  startTime: string;
  endTime: string;
  stage: number;
}

export interface DailySleep {
  date: string;
  totalDuration: number;
  totalLight: number;
  totalDeep: number;
  totalRem: number;
  totalAwake: number;
  avgScore: number;
  avgEfficiency: number;
  sessionsCount: number;
}

export interface SleepStats {
  avgDuration: number;
  avgScore: number;
  avgEfficiency: number;
  avgDeep: number;
  avgRem: number;
  avgLight: number;
  totalDuration: number;
  daysCount: number;
  sessionsCount: number;
}

export interface WeeklySleep {
  week: string;
  avgDuration: number;
  avgScore: number;
  count: number;
}

export interface ExerciseRecord {
  id: number;
  exerciseType: number;
  exerciseTypeName: string;
  startTime: string;
  endTime: string;
  duration: number;
  durationMinutes: number;
  distance: number | null;
  calories: number | null;
  avgHeartRate: number | null;
  maxHeartRate: number | null;
  datauuid: string;
}

export interface ExerciseStats {
  totalWorkouts: number;
  totalDurationMinutes: number;
  totalCalories: number;
  totalDistanceKm: number;
  avgHeartRate: number;
  byType: {
    type: number;
    typeName: string;
    count: number;
    totalDurationMinutes: number;
    totalCalories: number;
  }[];
}

export interface StepsRecord {
  id: number;
  date: string;
  stepCount: number;
  distance: number | null;
  calories: number | null;
}

export interface StepsStats {
  avgSteps: number;
  maxSteps: number;
  minSteps: number;
  totalSteps: number;
  totalDistanceKm: number;
  totalCalories: number;
  daysCount: number;
  goalDays: number;
  goalPercentage: number;
}

export interface WeeklySteps {
  week: string;
  avgSteps: number;
  totalSteps: number;
  daysCount: number;
}

export interface HeatmapData {
  date: string;
  steps: number;
}

export interface BloodPressureRecord {
  id: number;
  timestamp: string;
  systolic: number;
  diastolic: number;
  pulse: number | null;
}

export interface BloodPressureStats {
  avgSystolic: number;
  avgDiastolic: number;
  avgPulse: number;
  maxSystolic: number;
  minSystolic: number;
  maxDiastolic: number;
  minDiastolic: number;
  count: number;
}

export interface WeightRecord {
  id: number;
  timestamp: string;
  weight: number;
  bodyFat: number | null;
  muscleMass: number | null;
}

export interface WeightStats {
  avgWeight: number;
  maxWeight: number;
  minWeight: number;
  avgBodyFat: number;
  avgMuscleMass: number;
  count: number;
  latestWeight: number;
  weightChange: number;
}
