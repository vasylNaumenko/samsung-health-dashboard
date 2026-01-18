import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, MoreThanOrEqual, LessThanOrEqual } from 'typeorm';
import { HeartRate } from '../../database/entities/heart-rate.entity';

@Injectable()
export class HeartRateService {
  constructor(
    @InjectRepository(HeartRate)
    private heartRateRepo: Repository<HeartRate>,
  ) {}

  // Convert ISO string to SQLite datetime format
  private toSqliteDate(isoString: string): string {
    return isoString.replace('T', ' ').replace('Z', '');
  }

  async findAll(from?: string, to?: string) {
    const qb = this.heartRateRepo.createQueryBuilder('hr');

    // Convert ISO to SQLite format for proper string comparison
    if (from) qb.andWhere('hr.timestamp >= :from', { from: this.toSqliteDate(from) });
    if (to) qb.andWhere('hr.timestamp <= :to', { to: this.toSqliteDate(to) });

    return qb.orderBy('hr.timestamp', 'ASC').getMany();
  }

  async getStats(from?: string, to?: string) {
    const qb = this.heartRateRepo
      .createQueryBuilder('hr')
      .select('AVG(hr.heartRate)', 'avg')
      .addSelect('MIN(hr.heartRate)', 'min')
      .addSelect('MAX(hr.heartRate)', 'max')
      .addSelect('COUNT(*)', 'count');

    // Convert ISO to SQLite format for proper string comparison
    if (from) qb.andWhere('hr.timestamp >= :from', { from: this.toSqliteDate(from) });
    if (to) qb.andWhere('hr.timestamp <= :to', { to: this.toSqliteDate(to) });

    const result = await qb.getRawOne();

    // Calculate heart rate zones
    const zones = await this.calculateZones(from, to);

    return {
      avg: Math.round(result.avg * 10) / 10,
      min: result.min,
      max: result.max,
      count: parseInt(result.count),
      zones,
    };
  }

  private async calculateZones(from?: string, to?: string) {
    const qb = this.heartRateRepo.createQueryBuilder('hr');

    // Convert ISO to SQLite format for proper string comparison
    if (from) qb.andWhere('hr.timestamp >= :from', { from: this.toSqliteDate(from) });
    if (to) qb.andWhere('hr.timestamp <= :to', { to: this.toSqliteDate(to) });

    const records = await qb.getMany();

    const zones = {
      rest: 0,      // < 60
      light: 0,     // 60-100
      moderate: 0,  // 100-140
      vigorous: 0,  // 140-170
      peak: 0,      // > 170
    };

    for (const r of records) {
      if (r.heartRate < 60) zones.rest++;
      else if (r.heartRate < 100) zones.light++;
      else if (r.heartRate < 140) zones.moderate++;
      else if (r.heartRate < 170) zones.vigorous++;
      else zones.peak++;
    }

    return zones;
  }

  async getDailyStats(from?: string, to?: string) {
    const qb = this.heartRateRepo
      .createQueryBuilder('hr')
      .select("strftime('%Y-%m-%d', hr.timestamp)", 'date')
      .addSelect('AVG(hr.heartRate)', 'avg')
      .addSelect('MIN(hr.heartRate)', 'min')
      .addSelect('MAX(hr.heartRate)', 'max')
      .addSelect('COUNT(*)', 'count')
      .groupBy("strftime('%Y-%m-%d', hr.timestamp)")
      .orderBy('date', 'ASC');

    // Convert ISO to SQLite format for proper string comparison
    if (from) qb.andWhere('hr.timestamp >= :from', { from: this.toSqliteDate(from) });
    if (to) qb.andWhere('hr.timestamp <= :to', { to: this.toSqliteDate(to) });

    return qb.getRawMany();
  }
}
