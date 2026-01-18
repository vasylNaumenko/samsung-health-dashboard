import { Controller, Get, Query } from '@nestjs/common';
import { StepsService } from './steps.service';

@Controller('steps')
export class StepsController {
  constructor(private readonly stepsService: StepsService) {}

  @Get('daily')
  async getDaily(@Query('limit') limit?: string, @Query('offset') offset?: string) {
    return this.stepsService.getDaily(
      limit ? parseInt(limit) : undefined,
      offset ? parseInt(offset) : undefined
    );
  }

  @Get('stats')
  async getStats(@Query('limit') limit?: string, @Query('offset') offset?: string) {
    return this.stepsService.getStats(
      limit ? parseInt(limit) : undefined,
      offset ? parseInt(offset) : undefined
    );
  }

  @Get('weekly')
  async getWeeklyTrend(@Query('weeks') weeks?: string) {
    return this.stepsService.getWeeklyTrend(weeks ? parseInt(weeks) : 8);
  }

  @Get('heatmap')
  async getHeatmap(@Query('year') year?: string) {
    return this.stepsService.getMonthlyHeatmap(
      year ? parseInt(year) : new Date().getFullYear(),
    );
  }
}
