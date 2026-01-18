import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, MoreThanOrEqual, LessThanOrEqual } from 'typeorm';
import { Exercise } from '../../database/entities/exercise.entity';

// Exercise type mapping from Samsung Health
const EXERCISE_TYPES: Record<number, string> = {
  1001: 'Walking',
  1002: 'Running',
  1003: 'Hiking',
  1004: 'Treadmill',
  1005: 'Cycling',
  1006: 'Stationary Bike',
  1007: 'Swimming',
  1008: 'Weight Training',
  1009: 'Yoga',
  1010: 'Pilates',
  1011: 'Dancing',
  1012: 'Elliptical',
  1013: 'Rowing',
  1014: 'Stair Climbing',
  10001: 'Other Workout',
  10002: 'Circuit Training',
  10003: 'Stretching',
  10004: 'Aerobics',
  10005: 'Martial Arts',
  10006: 'Tennis',
  10007: 'Basketball',
  10008: 'Football',
  10009: 'Golf',
  10010: 'Badminton',
};

@Injectable()
export class ExerciseService {
  constructor(
    @InjectRepository(Exercise)
    private exerciseRepo: Repository<Exercise>,
  ) {}

  // Convert ISO string to SQLite datetime format
  private toSqliteDate(isoString: string): string {
    return isoString.replace('T', ' ').replace('Z', '');
  }

  getExerciseTypeName(type: number): string {
    return EXERCISE_TYPES[type] || `Exercise ${type}`;
  }

  async findAll(from?: string, to?: string, type?: string) {
    const qb = this.exerciseRepo.createQueryBuilder('e');

    // Convert ISO to SQLite format for proper string comparison
    if (from) qb.andWhere('e.startTime >= :from', { from: this.toSqliteDate(from) });
    if (to) qb.andWhere('e.startTime <= :to', { to: this.toSqliteDate(to) });
    if (type) qb.andWhere('e.exerciseType = :type', { type: parseInt(type) });

    const exercises = await qb.orderBy('e.startTime', 'DESC').getMany();

    return exercises.map((e) => ({
      ...e,
      exerciseTypeName: this.getExerciseTypeName(e.exerciseType),
      durationMinutes: Math.round(e.duration / 60000),
    }));
  }

  async findOne(id: string) {
    const exercise = await this.exerciseRepo.findOne({
      where: { datauuid: id },
    });

    if (!exercise) return null;

    return {
      ...exercise,
      exerciseTypeName: this.getExerciseTypeName(exercise.exerciseType),
      durationMinutes: Math.round(exercise.duration / 60000),
    };
  }

  async getStats(from?: string, to?: string) {
    const qb = this.exerciseRepo.createQueryBuilder('e');

    // Convert ISO to SQLite format for proper string comparison
    if (from) qb.andWhere('e.startTime >= :from', { from: this.toSqliteDate(from) });
    if (to) qb.andWhere('e.startTime <= :to', { to: this.toSqliteDate(to) });

    const result = await qb
      .select('COUNT(*)', 'totalWorkouts')
      .addSelect('SUM(e.duration)', 'totalDuration')
      .addSelect('SUM(e.calories)', 'totalCalories')
      .addSelect('SUM(e.distance)', 'totalDistance')
      .addSelect('AVG(e.avgHeartRate)', 'avgHeartRate')
      .getRawOne();

    // Get stats by exercise type
    const byTypeQb = this.exerciseRepo
      .createQueryBuilder('e')
      .select('e.exerciseType', 'type')
      .addSelect('COUNT(*)', 'count')
      .addSelect('SUM(e.duration)', 'totalDuration')
      .addSelect('SUM(e.calories)', 'totalCalories');
    if (from) byTypeQb.andWhere('e.startTime >= :from', { from: this.toSqliteDate(from) });
    if (to) byTypeQb.andWhere('e.startTime <= :to', { to: this.toSqliteDate(to) });
    const byType = await byTypeQb
      .groupBy('e.exerciseType')
      .orderBy('count', 'DESC')
      .getRawMany();

    return {
      totalWorkouts: parseInt(result.totalWorkouts),
      totalDurationMinutes: Math.round(result.totalDuration / 60000),
      totalCalories: Math.round(result.totalCalories || 0),
      totalDistanceKm: Math.round((result.totalDistance || 0) / 100) / 10,
      avgHeartRate: Math.round(result.avgHeartRate || 0),
      byType: byType.map((t) => ({
        type: t.type,
        typeName: this.getExerciseTypeName(t.type),
        count: parseInt(t.count),
        totalDurationMinutes: Math.round(t.totalDuration / 60000),
        totalCalories: Math.round(t.totalCalories || 0),
      })),
    };
  }

  async getRecent(limit: number = 5) {
    const exercises = await this.exerciseRepo.find({
      order: { startTime: 'DESC' },
      take: limit,
    });

    return exercises.map((e) => ({
      ...e,
      exerciseTypeName: this.getExerciseTypeName(e.exerciseType),
      durationMinutes: Math.round(e.duration / 60000),
    }));
  }
}
