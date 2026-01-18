import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Weight } from '../../database/entities/weight.entity';

@Injectable()
export class WeightService {
  constructor(
    @InjectRepository(Weight)
    private weightRepo: Repository<Weight>,
  ) {}

  async findAll(from?: string, to?: string) {
    const qb = this.weightRepo.createQueryBuilder('w');

    if (from) qb.andWhere('w.timestamp >= :from', { from: new Date(from) });
    if (to) qb.andWhere('w.timestamp <= :to', { to: new Date(to) });

    return qb.orderBy('w.timestamp', 'DESC').getMany();
  }

  async getStats(from?: string, to?: string) {
    const qb = this.weightRepo.createQueryBuilder('w');

    if (from) qb.andWhere('w.timestamp >= :from', { from: new Date(from) });
    if (to) qb.andWhere('w.timestamp <= :to', { to: new Date(to) });

    const result = await qb
      .select('AVG(w.weight)', 'avgWeight')
      .addSelect('MAX(w.weight)', 'maxWeight')
      .addSelect('MIN(w.weight)', 'minWeight')
      .addSelect('AVG(w.bodyFat)', 'avgBodyFat')
      .addSelect('AVG(w.muscleMass)', 'avgMuscleMass')
      .addSelect('COUNT(*)', 'count')
      .getRawOne();

    // Get latest and oldest for trend
    const latest = await this.weightRepo.findOne({
      where: {},
      order: { timestamp: 'DESC' },
    });

    const oldest = await this.weightRepo.findOne({
      where: {},
      order: { timestamp: 'ASC' },
    });

    const weightChange = latest && oldest ? latest.weight - oldest.weight : 0;

    return {
      avgWeight: Math.round(result.avgWeight * 10) / 10,
      maxWeight: result.maxWeight,
      minWeight: result.minWeight,
      avgBodyFat: Math.round((result.avgBodyFat || 0) * 10) / 10,
      avgMuscleMass: Math.round((result.avgMuscleMass || 0) * 10) / 10,
      count: parseInt(result.count),
      latestWeight: latest?.weight,
      weightChange: Math.round(weightChange * 10) / 10,
    };
  }

  async getLatest() {
    return this.weightRepo.findOne({
      where: {},
      order: { timestamp: 'DESC' },
    });
  }
}
