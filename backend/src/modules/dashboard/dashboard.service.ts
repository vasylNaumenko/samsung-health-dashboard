import { Injectable } from '@nestjs/common';
import { HeartRateService } from '../heart-rate/heart-rate.service';
import { SleepService } from '../sleep/sleep.service';
import { ExerciseService } from '../exercise/exercise.service';
import { StepsService } from '../steps/steps.service';
import { BloodPressureService } from '../blood-pressure/blood-pressure.service';
import { WeightService } from '../weight/weight.service';

@Injectable()
export class DashboardService {
  constructor(
    private heartRateService: HeartRateService,
    private sleepService: SleepService,
    private exerciseService: ExerciseService,
    private stepsService: StepsService,
    private bpService: BloodPressureService,
    private weightService: WeightService,
  ) {}

  async getSummary(from?: string, to?: string) {
    // For sleep and steps, use limit-based API (default: last 30 records)
    // For other services, keep date-based filtering
    const [heartRate, sleep, exercise, steps, bloodPressure, weight] =
      await Promise.all([
        this.heartRateService.getStats(from, to),
        this.sleepService.getStats(30), // Last 30 sleep records
        this.exerciseService.getStats(from, to),
        this.stepsService.getStats(30), // Last 30 step records
        this.bpService.getStats(from, to),
        this.weightService.getStats(from, to),
      ]);

    return {
      heartRate,
      sleep,
      exercise,
      steps,
      bloodPressure,
      weight,
    };
  }

  async getTrends() {
    const [heartRateDaily, sleepWeekly, stepsWeekly, recentExercises] =
      await Promise.all([
        this.heartRateService.getDailyStats(),
        this.sleepService.getWeeklyTrend(),
        this.stepsService.getWeeklyTrend(),
        this.exerciseService.getRecent(5),
      ]);

    return {
      heartRateDaily,
      sleepWeekly,
      stepsWeekly,
      recentExercises,
    };
  }

  async getToday() {
    // Get today's stats - limit to 1 record (most recent day)
    const [heartRate, steps] = await Promise.all([
      this.heartRateService.getStats(), // Heart rate still uses date-based, no params = today
      this.stepsService.getStats(1), // Get stats for most recent day only
    ]);

    return {
      heartRate,
      steps,
    };
  }

  async getWeekSummary() {
    const today = new Date();
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    return this.getSummary(weekAgo.toISOString(), today.toISOString());
  }
}
