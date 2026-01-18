import { Controller, Get, Query } from '@nestjs/common';
import { HeartRateService } from './heart-rate.service';

@Controller('heart-rate')
export class HeartRateController {
  constructor(private readonly heartRateService: HeartRateService) {}

  @Get()
  async findAll(@Query('from') from?: string, @Query('to') to?: string) {
    return this.heartRateService.findAll(from, to);
  }

  @Get('stats')
  async getStats(@Query('from') from?: string, @Query('to') to?: string) {
    return this.heartRateService.getStats(from, to);
  }

  @Get('daily')
  async getDailyStats(@Query('from') from?: string, @Query('to') to?: string) {
    return this.heartRateService.getDailyStats(from, to);
  }
}
