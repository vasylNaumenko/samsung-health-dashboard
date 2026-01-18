import { Controller, Get, Param, Query } from '@nestjs/common';
import { SleepService } from './sleep.service';
import { PaginationDto } from '../../common/dto/query.dto';

@Controller('sleep')
export class SleepController {
  constructor(private readonly sleepService: SleepService) {}

  @Get('daily')
  async getDaily(@Query() query: PaginationDto) {
    return this.sleepService.getDaily(query.limit, query.offset);
  }

  @Get('sessions')
  async findAll(@Query() query: PaginationDto) {
    return this.sleepService.findAll(query.limit, query.offset);
  }

  @Get('stats')
  async getStats(@Query() query: PaginationDto) {
    return this.sleepService.getStats(query.limit, query.offset);
  }

  @Get('weekly')
  async getWeeklyTrend(@Query('weeks') weeks?: number) {
    return this.sleepService.getWeeklyTrend(weeks || 8);
  }

  @Get('date/:date')
  async getSessionsByDate(@Param('date') date: string) {
    return this.sleepService.getSessionsByDate(date);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.sleepService.findOne(id);
  }

  @Get(':id/stages')
  async getStages(@Param('id') id: string) {
    return this.sleepService.getStages(id);
  }
}
