import { Controller, Get, Query } from '@nestjs/common';
import { BloodPressureService } from './blood-pressure.service';

@Controller('blood-pressure')
export class BloodPressureController {
  constructor(private readonly bpService: BloodPressureService) {}

  @Get()
  async findAll(@Query('from') from?: string, @Query('to') to?: string) {
    return this.bpService.findAll(from, to);
  }

  @Get('stats')
  async getStats(@Query('from') from?: string, @Query('to') to?: string) {
    return this.bpService.getStats(from, to);
  }

  @Get('latest')
  async getLatest() {
    return this.bpService.getLatest();
  }
}
