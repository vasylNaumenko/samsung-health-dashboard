import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { HeartRateModule } from '../heart-rate/heart-rate.module';
import { SleepModule } from '../sleep/sleep.module';
import { ExerciseModule } from '../exercise/exercise.module';
import { StepsModule } from '../steps/steps.module';
import { BloodPressureModule } from '../blood-pressure/blood-pressure.module';
import { WeightModule } from '../weight/weight.module';

@Module({
  imports: [
    HeartRateModule,
    SleepModule,
    ExerciseModule,
    StepsModule,
    BloodPressureModule,
    WeightModule,
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
