import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, MoreThanOrEqual, LessThanOrEqual } from 'typeorm';
import { BloodPressure } from '../../database/entities/blood-pressure.entity';

@Injectable()
export class BloodPressureService {
  constructor(
    @InjectRepository(BloodPressure)
    private bpRepo: Repository<BloodPressure>,
  ) {}

  async findAll(from?: string, to?: string) {
    const qb = this.bpRepo.createQueryBuilder('bp');

    if (from) qb.andWhere('bp.timestamp >= :from', { from: new Date(from) });
    if (to) qb.andWhere('bp.timestamp <= :to', { to: new Date(to) });

    return qb.orderBy('bp.timestamp', 'DESC').getMany();
  }

  async getStats(from?: string, to?: string) {
    const qb = this.bpRepo.createQueryBuilder('bp');

    if (from) qb.andWhere('bp.timestamp >= :from', { from: new Date(from) });
    if (to) qb.andWhere('bp.timestamp <= :to', { to: new Date(to) });

    const result = await qb
      .select('AVG(bp.systolic)', 'avgSystolic')
      .addSelect('AVG(bp.diastolic)', 'avgDiastolic')
      .addSelect('AVG(bp.pulse)', 'avgPulse')
      .addSelect('MAX(bp.systolic)', 'maxSystolic')
      .addSelect('MIN(bp.systolic)', 'minSystolic')
      .addSelect('MAX(bp.diastolic)', 'maxDiastolic')
      .addSelect('MIN(bp.diastolic)', 'minDiastolic')
      .addSelect('COUNT(*)', 'count')
      .getRawOne();

    return {
      avgSystolic: Math.round(result.avgSystolic * 10) / 10,
      avgDiastolic: Math.round(result.avgDiastolic * 10) / 10,
      avgPulse: Math.round(result.avgPulse || 0),
      maxSystolic: result.maxSystolic,
      minSystolic: result.minSystolic,
      maxDiastolic: result.maxDiastolic,
      minDiastolic: result.minDiastolic,
      count: parseInt(result.count),
    };
  }

  async getLatest() {
    return this.bpRepo.findOne({
      where: {},
      order: { timestamp: 'DESC' },
    });
  }
}
