import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { createReadStream, readdirSync, existsSync } from 'fs';
import { join } from 'path';
import { parse } from 'csv-parse';

import { HeartRate } from '../../database/entities/heart-rate.entity';
import { Sleep } from '../../database/entities/sleep.entity';
import { SleepStage } from '../../database/entities/sleep-stage.entity';
import { Exercise } from '../../database/entities/exercise.entity';
import { Steps } from '../../database/entities/steps.entity';
import { BloodPressure } from '../../database/entities/blood-pressure.entity';
import { Weight } from '../../database/entities/weight.entity';

const IMPORT_DIR = join(__dirname, '..', '..', '..', '..', 'import');

@Injectable()
export class ImportService {
  constructor(
    @InjectRepository(HeartRate)
    private heartRateRepo: Repository<HeartRate>,
    @InjectRepository(Sleep)
    private sleepRepo: Repository<Sleep>,
    @InjectRepository(SleepStage)
    private sleepStageRepo: Repository<SleepStage>,
    @InjectRepository(Exercise)
    private exerciseRepo: Repository<Exercise>,
    @InjectRepository(Steps)
    private stepsRepo: Repository<Steps>,
    @InjectRepository(BloodPressure)
    private bloodPressureRepo: Repository<BloodPressure>,
    @InjectRepository(Weight)
    private weightRepo: Repository<Weight>,
  ) {}

  async autoImportIfEmpty(): Promise<void> {
    const heartRateCount = await this.heartRateRepo.count();
    if (heartRateCount === 0 && existsSync(IMPORT_DIR)) {
      console.log('Database is empty, starting auto-import...');
      await this.importAll();
    }
  }

  async getStatus() {
    const [heartRate, sleep, sleepStage, exercise, steps, bloodPressure, weight] =
      await Promise.all([
        this.heartRateRepo.count(),
        this.sleepRepo.count(),
        this.sleepStageRepo.count(),
        this.exerciseRepo.count(),
        this.stepsRepo.count(),
        this.bloodPressureRepo.count(),
        this.weightRepo.count(),
      ]);

    return {
      heartRate,
      sleep,
      sleepStage,
      exercise,
      steps,
      bloodPressure,
      weight,
      total: heartRate + sleep + sleepStage + exercise + steps + bloodPressure + weight,
    };
  }

  async clearAll(): Promise<void> {
    await this.sleepStageRepo.clear();
    await this.heartRateRepo.clear();
    await this.sleepRepo.clear();
    await this.exerciseRepo.clear();
    await this.stepsRepo.clear();
    await this.bloodPressureRepo.clear();
    await this.weightRepo.clear();
  }

  async importAll() {
    if (!existsSync(IMPORT_DIR)) {
      return { error: 'Import directory not found', path: IMPORT_DIR };
    }

    const files = readdirSync(IMPORT_DIR).filter((f) => f.endsWith('.csv'));
    const stats = {
      heartRate: 0,
      sleep: 0,
      sleepStage: 0,
      exercise: 0,
      steps: 0,
      bloodPressure: 0,
      weight: 0,
    };

    // First pass: import everything except sleep stages
    for (const file of files) {
      const filePath = join(IMPORT_DIR, file);

      if (file.includes('tracker.heart_rate')) {
        stats.heartRate += await this.importHeartRate(filePath);
      } else if (file.includes('shealth.sleep.') && !file.includes('sleep_stage') && !file.includes('sleep_combined') && !file.includes('sleep_raw') && !file.includes('sleep_coaching')) {
        stats.sleep += await this.importSleep(filePath);
      } else if (file.includes('shealth.exercise.') && !file.includes('recovery')) {
        stats.exercise += await this.importExercise(filePath);
      } else if (file.includes('pedometer_day_summary')) {
        stats.steps += await this.importSteps(filePath);
      } else if (file.includes('blood_pressure')) {
        stats.bloodPressure += await this.importBloodPressure(filePath);
      } else if (file.includes('health.weight')) {
        stats.weight += await this.importWeight(filePath);
      }
    }

    // Second pass: import sleep stages after sleep records exist
    for (const file of files) {
      if (file.includes('sleep_stage')) {
        const filePath = join(IMPORT_DIR, file);
        stats.sleepStage += await this.importSleepStage(filePath);
      }
    }

    console.log('Import completed:', stats);
    return stats;
  }

  private parseDate(dateStr: string): Date | undefined {
    if (!dateStr) return undefined;
    const date = new Date(dateStr);
    return isNaN(date.getTime()) ? undefined : date;
  }

  private parseFloat(val: string): number | undefined {
    if (!val || val === '') return undefined;
    const num = parseFloat(val);
    return isNaN(num) ? undefined : num;
  }

  private parseInt(val: string): number | undefined {
    if (!val || val === '') return undefined;
    const num = parseInt(val, 10);
    return isNaN(num) ? undefined : num;
  }

  private async parseCSV(filePath: string): Promise<Record<string, string>[]> {
    return new Promise((resolve, reject) => {
      const records: Record<string, string>[] = [];
      const parser = createReadStream(filePath, { encoding: 'utf-8' })
        .pipe(
          parse({
            columns: true,
            skip_empty_lines: true,
            from_line: 2, // Skip first metadata line
            bom: true,
            relax_column_count: true, // Allow varying column counts
          }),
        );

      parser.on('data', (row) => records.push(row));
      parser.on('end', () => resolve(records));
      parser.on('error', reject);
    });
  }

  private async importHeartRate(filePath: string): Promise<number> {
    const records = await this.parseCSV(filePath);
    let imported = 0;

    for (const row of records) {
      const datauuid = row['com.samsung.health.heart_rate.datauuid'];
      if (!datauuid) continue;

      const exists = await this.heartRateRepo.findOne({ where: { datauuid } });
      if (exists) continue;

      const timestamp = this.parseDate(row['com.samsung.health.heart_rate.start_time']);
      const heartRate = this.parseFloat(row['com.samsung.health.heart_rate.heart_rate']);

      if (!timestamp || !heartRate) continue;

      await this.heartRateRepo.save({
        timestamp,
        heartRate,
        min: this.parseFloat(row['com.samsung.health.heart_rate.min']),
        max: this.parseFloat(row['com.samsung.health.heart_rate.max']),
        deviceUuid: row['com.samsung.health.heart_rate.deviceuuid'],
        datauuid,
      });
      imported++;
    }

    console.log(`Imported ${imported} heart rate records`);
    return imported;
  }

  private async importSleep(filePath: string): Promise<number> {
    const records = await this.parseCSV(filePath);
    let imported = 0;

    for (const row of records) {
      const datauuid = row['com.samsung.health.sleep.datauuid'];
      if (!datauuid) continue;

      const exists = await this.sleepRepo.findOne({ where: { datauuid } });
      if (exists) continue;

      const startTime = this.parseDate(row['com.samsung.health.sleep.start_time']);
      const endTime = this.parseDate(row['com.samsung.health.sleep.end_time']);

      if (!startTime || !endTime) continue;

      const duration = this.parseInt(row['sleep_duration']) ||
        Math.floor((endTime.getTime() - startTime.getTime()) / 60000);

      await this.sleepRepo.save({
        startTime,
        endTime,
        duration,
        sleepScore: this.parseInt(row['sleep_score']),
        efficiency: this.parseFloat(row['efficiency']),
        lightDuration: this.parseInt(row['total_light_duration']),
        deepDuration: this.parseInt(row['factor_05']), // Deep sleep is in factor_05
        remDuration: this.parseInt(row['total_rem_duration']),
        awakeDuration: this.parseInt(row['factor_06']), // Awake time is in factor_06
        deviceUuid: row['com.samsung.health.sleep.deviceuuid'],
        datauuid,
      });
      imported++;
    }

    console.log(`Imported ${imported} sleep records`);
    return imported;
  }

  private async importSleepStage(filePath: string): Promise<number> {
    const records = await this.parseCSV(filePath);
    let imported = 0;

    for (const row of records) {
      const datauuid = row['datauuid'];
      if (!datauuid) continue;

      const exists = await this.sleepStageRepo.findOne({ where: { datauuid } });
      if (exists) continue;

      const startTime = this.parseDate(row['start_time']);
      const endTime = this.parseDate(row['end_time']);
      const stage = this.parseInt(row['stage']);

      if (!startTime || !endTime || !stage) continue;

      await this.sleepStageRepo.save({
        sleepId: row['sleep_id'],
        startTime,
        endTime,
        stage,
        deviceUuid: row['deviceuuid'],
        datauuid,
      });
      imported++;
    }

    console.log(`Imported ${imported} sleep stage records`);
    return imported;
  }

  private async importExercise(filePath: string): Promise<number> {
    const records = await this.parseCSV(filePath);
    let imported = 0;

    for (const row of records) {
      const datauuid = row['com.samsung.health.exercise.datauuid'];
      if (!datauuid) continue;

      const exists = await this.exerciseRepo.findOne({ where: { datauuid } });
      if (exists) continue;

      const startTime = this.parseDate(row['com.samsung.health.exercise.start_time']);
      const endTime = this.parseDate(row['com.samsung.health.exercise.end_time']);

      if (!startTime || !endTime) continue;

      await this.exerciseRepo.save({
        exerciseType: this.parseInt(row['com.samsung.health.exercise.exercise_type']) || 0,
        startTime,
        endTime,
        duration: this.parseInt(row['com.samsung.health.exercise.duration']) || 0,
        distance: this.parseFloat(row['com.samsung.health.exercise.distance']),
        calories: this.parseFloat(row['com.samsung.health.exercise.calorie']),
        avgHeartRate: this.parseFloat(row['com.samsung.health.exercise.mean_heart_rate']),
        maxHeartRate: this.parseFloat(row['com.samsung.health.exercise.max_heart_rate']),
        minHeartRate: this.parseFloat(row['com.samsung.health.exercise.min_heart_rate']),
        avgSpeed: this.parseFloat(row['com.samsung.health.exercise.mean_speed']),
        maxSpeed: this.parseFloat(row['com.samsung.health.exercise.max_speed']),
        deviceUuid: row['com.samsung.health.exercise.deviceuuid'],
        datauuid,
      });
      imported++;
    }

    console.log(`Imported ${imported} exercise records`);
    return imported;
  }

  private async importSteps(filePath: string): Promise<number> {
    const records = await this.parseCSV(filePath);
    let imported = 0;

    for (const row of records) {
      const datauuid = row['datauuid'];
      if (!datauuid) continue;

      const exists = await this.stepsRepo.findOne({ where: { datauuid } });
      if (exists) continue;

      // day_time is timestamp in milliseconds
      const dayTime = this.parseInt(row['day_time']);
      if (!dayTime) continue;

      const date = new Date(dayTime);

      await this.stepsRepo.save({
        date,
        stepCount: this.parseInt(row['step_count']) || 0,
        distance: this.parseFloat(row['distance']),
        calories: this.parseFloat(row['calorie']),
        activeTime: this.parseInt(row['active_time']),
        runSteps: this.parseInt(row['run_step_count']),
        walkSteps: this.parseInt(row['walk_step_count']),
        deviceUuid: row['deviceuuid'],
        datauuid,
      });
      imported++;
    }

    console.log(`Imported ${imported} steps records`);
    return imported;
  }

  private async importBloodPressure(filePath: string): Promise<number> {
    const records = await this.parseCSV(filePath);
    let imported = 0;

    for (const row of records) {
      const datauuid = row['com.samsung.health.blood_pressure.datauuid'];
      if (!datauuid) continue;

      const exists = await this.bloodPressureRepo.findOne({ where: { datauuid } });
      if (exists) continue;

      const timestamp = this.parseDate(row['com.samsung.health.blood_pressure.start_time']);
      const systolic = this.parseFloat(row['com.samsung.health.blood_pressure.systolic']);
      const diastolic = this.parseFloat(row['com.samsung.health.blood_pressure.diastolic']);

      if (!timestamp || !systolic || !diastolic) continue;

      await this.bloodPressureRepo.save({
        timestamp,
        systolic,
        diastolic,
        pulse: this.parseInt(row['com.samsung.health.blood_pressure.pulse']),
        deviceUuid: row['com.samsung.health.blood_pressure.deviceuuid'],
        datauuid,
      });
      imported++;
    }

    console.log(`Imported ${imported} blood pressure records`);
    return imported;
  }

  private async importWeight(filePath: string): Promise<number> {
    const records = await this.parseCSV(filePath);
    let imported = 0;

    for (const row of records) {
      const datauuid = row['datauuid'];
      if (!datauuid) continue;

      const exists = await this.weightRepo.findOne({ where: { datauuid } });
      if (exists) continue;

      const timestamp = this.parseDate(row['start_time']);
      const weight = this.parseFloat(row['weight']);

      if (!timestamp || !weight) continue;

      await this.weightRepo.save({
        timestamp,
        weight,
        bodyFat: this.parseFloat(row['body_fat']),
        muscleMass: this.parseFloat(row['muscle_mass']),
        skeletalMuscle: this.parseFloat(row['skeletal_muscle']),
        height: this.parseFloat(row['height']),
        deviceUuid: row['deviceuuid'],
        datauuid,
      });
      imported++;
    }

    console.log(`Imported ${imported} weight records`);
    return imported;
  }
}
