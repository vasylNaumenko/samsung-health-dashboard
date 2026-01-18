import { Controller, Get, Query } from '@nestjs/common';
import { WeightService } from './weight.service';

@Controller('weight')
export class WeightController {
  constructor(private readonly weightService: WeightService) {}

  @Get()
  async findAll(@Query('from') from?: string, @Query('to') to?: string) {
    return this.weightService.findAll(from, to);
  }

  @Get('stats')
  async getStats(@Query('from') from?: string, @Query('to') to?: string) {
    return this.weightService.getStats(from, to);
  }

  @Get('latest')
  async getLatest() {
    return this.weightService.getLatest();
  }
}
