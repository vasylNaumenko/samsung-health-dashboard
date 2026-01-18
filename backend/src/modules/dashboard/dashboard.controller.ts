import { Controller, Get, Query } from '@nestjs/common';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('summary')
  async getSummary(@Query('from') from?: string, @Query('to') to?: string) {
    return this.dashboardService.getSummary(from, to);
  }

  @Get('trends')
  async getTrends() {
    return this.dashboardService.getTrends();
  }

  @Get('today')
  async getToday() {
    return this.dashboardService.getToday();
  }

  @Get('week')
  async getWeekSummary() {
    return this.dashboardService.getWeekSummary();
  }
}
