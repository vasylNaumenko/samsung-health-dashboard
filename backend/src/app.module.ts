import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';

import { HeartRate } from './database/entities/heart-rate.entity';
import { Sleep } from './database/entities/sleep.entity';
import { SleepStage } from './database/entities/sleep-stage.entity';
import { Exercise } from './database/entities/exercise.entity';
import { Steps } from './database/entities/steps.entity';
import { BloodPressure } from './database/entities/blood-pressure.entity';
import { Weight } from './database/entities/weight.entity';

import { ImportModule } from './modules/import/import.module';
import { HeartRateModule } from './modules/heart-rate/heart-rate.module';
import { SleepModule } from './modules/sleep/sleep.module';
import { ExerciseModule } from './modules/exercise/exercise.module';
import { StepsModule } from './modules/steps/steps.module';
import { BloodPressureModule } from './modules/blood-pressure/blood-pressure.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { WeightModule } from './modules/weight/weight.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: join(process.cwd(), 'data.sqlite'),
      entities: [HeartRate, Sleep, SleepStage, Exercise, Steps, BloodPressure, Weight],
      synchronize: true,
    }),
    ImportModule,
    HeartRateModule,
    SleepModule,
    ExerciseModule,
    StepsModule,
    BloodPressureModule,
    DashboardModule,
    WeightModule,
  ],
})
export class AppModule {}
