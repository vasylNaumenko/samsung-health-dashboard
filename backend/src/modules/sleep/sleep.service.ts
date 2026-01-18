import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Sleep } from '../../database/entities/sleep.entity';
import { SleepStage } from '../../database/entities/sleep-stage.entity';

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

@Injectable()
export class SleepService {
  constructor(
    @InjectRepository(Sleep)
    private sleepRepo: Repository<Sleep>,
    @InjectRepository(SleepStage)
    private sleepStageRepo: Repository<SleepStage>,
  ) {}

  // Get sleep data grouped by day
  async getDaily(limit?: number, offset?: number): Promise<DailySleep[]> {
    const result = await this.sleepRepo
      .createQueryBuilder('s')
      .select("date(s.startTime)", 'date')
      .addSelect('SUM(s.duration)', 'totalDuration')
      .addSelect('SUM(s.lightDuration)', 'totalLight')
      .addSelect('SUM(s.deepDuration)', 'totalDeep')
      .addSelect('SUM(s.remDuration)', 'totalRem')
      .addSelect('SUM(s.awakeDuration)', 'totalAwake')
      .addSelect('AVG(s.sleepScore)', 'avgScore')
      .addSelect('AVG(s.efficiency)', 'avgEfficiency')
      .addSelect('COUNT(*)', 'sessionsCount')
      .groupBy("date(s.startTime)")
      .orderBy('date', 'DESC')
      .limit(limit || 1000)
      .offset(offset || 0)
      .getRawMany();

    return result.map(r => ({
      date: r.date,
      totalDuration: Math.round(r.totalDuration || 0),
      totalLight: Math.round(r.totalLight || 0),
      totalDeep: Math.round(r.totalDeep || 0),
      totalRem: Math.round(r.totalRem || 0),
      totalAwake: Math.round(r.totalAwake || 0),
      avgScore: Math.round(r.avgScore || 0),
      avgEfficiency: Math.round(r.avgEfficiency || 0),
      sessionsCount: parseInt(r.sessionsCount) || 1,
    }));
  }

  // Get all individual records (for session details)
  async findAll(limit?: number, offset?: number) {
    const qb = this.sleepRepo.createQueryBuilder('s')
      .orderBy('s.startTime', 'DESC');

    if (limit) qb.take(limit);
    if (offset) qb.skip(offset);

    return qb.getMany();
  }

  async findOne(id: string) {
    return this.sleepRepo.findOne({
      where: { datauuid: id },
    });
  }

  // Get sessions for a specific date
  async getSessionsByDate(date: string) {
    return this.sleepRepo
      .createQueryBuilder('s')
      .where("date(s.startTime) = :date", { date })
      .orderBy('s.startTime', 'ASC')
      .getMany();
  }

  async getStages(sleepId: string) {
    return this.sleepStageRepo.find({
      where: { sleepId },
      order: { startTime: 'ASC' },
    });
  }

  async getStats(limit?: number, offset?: number) {
    // Get daily aggregated data
    const dailyData = await this.getDaily(limit, offset);

    if (dailyData.length === 0) {
      return {
        avgDuration: 0,
        avgScore: 0,
        avgEfficiency: 0,
        avgDeep: 0,
        avgRem: 0,
        avgLight: 0,
        totalDuration: 0,
        daysCount: 0,
        sessionsCount: 0,
      };
    }

    const totals = dailyData.reduce((acc, d) => ({
      duration: acc.duration + d.totalDuration,
      score: acc.score + d.avgScore,
      efficiency: acc.efficiency + d.avgEfficiency,
      deep: acc.deep + d.totalDeep,
      rem: acc.rem + d.totalRem,
      light: acc.light + d.totalLight,
      sessions: acc.sessions + d.sessionsCount,
    }), { duration: 0, score: 0, efficiency: 0, deep: 0, rem: 0, light: 0, sessions: 0 });

    const daysCount = dailyData.length;

    return {
      avgDuration: Math.round(totals.duration / daysCount),
      avgScore: Math.round((totals.score / daysCount) * 10) / 10,
      avgEfficiency: Math.round((totals.efficiency / daysCount) * 10) / 10,
      avgDeep: Math.round(totals.deep / daysCount),
      avgRem: Math.round(totals.rem / daysCount),
      avgLight: Math.round(totals.light / daysCount),
      totalDuration: totals.duration,
      daysCount,
      sessionsCount: totals.sessions,
    };
  }

  async getWeeklyTrend(weeks: number = 8) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - weeks * 7);

    return this.sleepRepo
      .createQueryBuilder('s')
      .select("strftime('%Y-%W', s.startTime)", 'week')
      .addSelect('AVG(s.duration)', 'avgDuration')
      .addSelect('AVG(s.sleepScore)', 'avgScore')
      .addSelect('COUNT(*)', 'count')
      .where('s.startTime >= :start', { start: startDate })
      .groupBy("strftime('%Y-%W', s.startTime)")
      .orderBy('week', 'ASC')
      .getRawMany();
  }
}
