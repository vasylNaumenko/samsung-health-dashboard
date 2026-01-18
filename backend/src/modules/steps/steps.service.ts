import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, MoreThanOrEqual, LessThanOrEqual } from 'typeorm';
import { Steps } from '../../database/entities/steps.entity';

@Injectable()
export class StepsService {
  constructor(
    @InjectRepository(Steps)
    private stepsRepo: Repository<Steps>,
  ) {}

  // Convert ISO string to SQLite datetime format
  private toSqliteDate(isoString: string): string {
    return isoString.replace('T', ' ').replace('Z', '');
  }

  async getDaily(limit?: number, offset?: number) {
    const qb = this.stepsRepo.createQueryBuilder('s')
      .orderBy('s.date', 'DESC');

    if (limit) qb.take(limit);
    if (offset) qb.skip(offset);

    return qb.getMany();
  }

  async getStats(limit?: number, offset?: number) {
    const records = await this.getDaily(limit, offset);

    if (records.length === 0) {
      return {
        avgSteps: 0,
        maxSteps: 0,
        minSteps: 0,
        totalSteps: 0,
        totalDistanceKm: 0,
        totalCalories: 0,
        daysCount: 0,
        goalDays: 0,
        goalPercentage: 0,
      };
    }

    const sum = records.reduce((acc, r) => ({
      steps: acc.steps + (r.stepCount || 0),
      distance: acc.distance + (r.distance || 0),
      calories: acc.calories + (r.calories || 0),
    }), { steps: 0, distance: 0, calories: 0 });

    const maxSteps = Math.max(...records.map(r => r.stepCount || 0));
    const minSteps = Math.min(...records.map(r => r.stepCount || 0));
    const goalDays = records.filter(r => r.stepCount >= 10000).length;
    const count = records.length;

    return {
      avgSteps: Math.round(sum.steps / count),
      maxSteps,
      minSteps,
      totalSteps: sum.steps,
      totalDistanceKm: Math.round(sum.distance / 100) / 10,
      totalCalories: Math.round(sum.calories),
      daysCount: count,
      goalDays,
      goalPercentage: Math.round((goalDays / count) * 100),
    };
  }

  async getWeeklyTrend(weeks: number = 8) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - weeks * 7);

    return this.stepsRepo
      .createQueryBuilder('s')
      .select("strftime('%Y-%W', s.date)", 'week')
      .addSelect('AVG(s.stepCount)', 'avgSteps')
      .addSelect('SUM(s.stepCount)', 'totalSteps')
      .addSelect('COUNT(*)', 'daysCount')
      .where('s.date >= :start', { start: startDate })
      .groupBy("strftime('%Y-%W', s.date)")
      .orderBy('week', 'ASC')
      .getRawMany();
  }

  async getMonthlyHeatmap(year: number) {
    return this.stepsRepo
      .createQueryBuilder('s')
      .select("strftime('%Y-%m-%d', s.date)", 'date')
      .addSelect('s.stepCount', 'steps')
      .where("strftime('%Y', s.date) = :year", { year: year.toString() })
      .orderBy('date', 'ASC')
      .getRawMany();
  }
}
