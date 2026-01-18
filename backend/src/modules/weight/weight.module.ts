import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Weight } from '../../database/entities/weight.entity';
import { WeightController } from './weight.controller';
import { WeightService } from './weight.service';

@Module({
  imports: [TypeOrmModule.forFeature([Weight])],
  controllers: [WeightController],
  providers: [WeightService],
  exports: [WeightService],
})
export class WeightModule {}
