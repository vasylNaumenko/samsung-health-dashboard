import { Controller, Get, Param, Query } from '@nestjs/common';
import { ExerciseService } from './exercise.service';

@Controller('exercise')
export class ExerciseController {
  constructor(private readonly exerciseService: ExerciseService) {}

  @Get()
  async findAll(
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('type') type?: string,
  ) {
    return this.exerciseService.findAll(from, to, type);
  }

  @Get('stats')
  async getStats(@Query('from') from?: string, @Query('to') to?: string) {
    return this.exerciseService.getStats(from, to);
  }

  @Get('recent')
  async getRecent(@Query('limit') limit?: string) {
    return this.exerciseService.getRecent(limit ? parseInt(limit) : 5);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.exerciseService.findOne(id);
  }
}
