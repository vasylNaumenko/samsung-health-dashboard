import { Controller, Get, Param, Query } from '@nestjs/common';
import { ExerciseService } from './exercise.service';
import { DateRangeDto, ExerciseQueryDto } from '../../common/dto/query.dto';

@Controller('exercise')
export class ExerciseController {
  constructor(private readonly exerciseService: ExerciseService) {}

  @Get()
  async findAll(@Query() query: ExerciseQueryDto) {
    return this.exerciseService.findAll(query.from, query.to, query.type);
  }

  @Get('stats')
  async getStats(@Query() query: DateRangeDto) {
    return this.exerciseService.getStats(query.from, query.to);
  }

  @Get('recent')
  async getRecent(@Query('limit') limit?: number) {
    return this.exerciseService.getRecent(limit || 5);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.exerciseService.findOne(id);
  }
}
