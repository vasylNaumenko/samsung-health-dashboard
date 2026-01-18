import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Sleep } from '../../database/entities/sleep.entity';
import { SleepStage } from '../../database/entities/sleep-stage.entity';
import { SleepController } from './sleep.controller';
import { SleepService } from './sleep.service';

@Module({
  imports: [TypeOrmModule.forFeature([Sleep, SleepStage])],
  controllers: [SleepController],
  providers: [SleepService],
  exports: [SleepService],
})
export class SleepModule {}
