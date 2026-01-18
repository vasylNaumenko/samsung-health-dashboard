import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ImportService } from './import.service';
import { ImportController } from './import.controller';
import { HeartRate } from '../../database/entities/heart-rate.entity';
import { Sleep } from '../../database/entities/sleep.entity';
import { SleepStage } from '../../database/entities/sleep-stage.entity';
import { Exercise } from '../../database/entities/exercise.entity';
import { Steps } from '../../database/entities/steps.entity';
import { BloodPressure } from '../../database/entities/blood-pressure.entity';
import { Weight } from '../../database/entities/weight.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      HeartRate,
      Sleep,
      SleepStage,
      Exercise,
      Steps,
      BloodPressure,
      Weight,
    ]),
  ],
  controllers: [ImportController],
  providers: [ImportService],
  exports: [ImportService],
})
export class ImportModule {}
