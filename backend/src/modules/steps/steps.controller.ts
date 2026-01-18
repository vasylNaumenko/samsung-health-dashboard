import { Controller, Get, Query } from '@nestjs/common';
import { StepsService } from './steps.service';
import { PaginationDto } from '../../common/dto/query.dto';

@Controller('steps')
export class StepsController {
  constructor(private readonly stepsService: StepsService) {}

  @Get('daily')
  async getDaily(@Query() query: PaginationDto) {
    return this.stepsService.getDaily(query.limit, query.offset);
  }

  @Get('stats')
  async getStats(@Query() query: PaginationDto) {
    return this.stepsService.getStats(query.limit, query.offset);
  }

  @Get('weekly')
  async getWeeklyTrend(@Query('weeks') weeks?: number) {
    return this.stepsService.getWeeklyTrend(weeks || 8);
  }

  @Get('heatmap')
  async getHeatmap(@Query('year') year?: number) {
    return this.stepsService.getMonthlyHeatmap(year || new Date().getFullYear());
  }
}
