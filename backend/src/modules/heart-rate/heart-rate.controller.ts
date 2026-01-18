import { Controller, Get, Query } from '@nestjs/common';
import { HeartRateService } from './heart-rate.service';
import { DateRangeDto } from '../../common/dto/query.dto';

@Controller('heart-rate')
export class HeartRateController {
  constructor(private readonly heartRateService: HeartRateService) {}

  @Get()
  async findAll(@Query() query: DateRangeDto) {
    return this.heartRateService.findAll(query.from, query.to);
  }

  @Get('stats')
  async getStats(@Query() query: DateRangeDto) {
    return this.heartRateService.getStats(query.from, query.to);
  }

  @Get('daily')
  async getDailyStats(@Query() query: DateRangeDto) {
    return this.heartRateService.getDailyStats(query.from, query.to);
  }
}
