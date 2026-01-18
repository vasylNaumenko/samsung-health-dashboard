import { Controller, Get, Param, Query } from '@nestjs/common';
import { SleepService } from './sleep.service';

@Controller('sleep')
export class SleepController {
  constructor(private readonly sleepService: SleepService) {}

  // Get daily aggregated sleep data (grouped by date)
  @Get('daily')
  async getDaily(@Query('limit') limit?: string, @Query('offset') offset?: string) {
    return this.sleepService.getDaily(
      limit ? parseInt(limit) : undefined,
      offset ? parseInt(offset) : undefined
    );
  }

  // Get all individual sessions
  @Get('sessions')
  async findAll(@Query('limit') limit?: string, @Query('offset') offset?: string) {
    return this.sleepService.findAll(
      limit ? parseInt(limit) : undefined,
      offset ? parseInt(offset) : undefined
    );
  }

  @Get('stats')
  async getStats(@Query('limit') limit?: string, @Query('offset') offset?: string) {
    return this.sleepService.getStats(
      limit ? parseInt(limit) : undefined,
      offset ? parseInt(offset) : undefined
    );
  }

  @Get('weekly')
  async getWeeklyTrend(@Query('weeks') weeks?: string) {
    return this.sleepService.getWeeklyTrend(weeks ? parseInt(weeks) : 8);
  }

  // Get sessions for a specific date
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
