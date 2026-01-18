import { Controller, Get, Query } from '@nestjs/common';
import { BloodPressureService } from './blood-pressure.service';
import { DateRangeDto } from '../../common/dto/query.dto';

@Controller('blood-pressure')
export class BloodPressureController {
  constructor(private readonly bpService: BloodPressureService) {}

  @Get()
  async findAll(@Query() query: DateRangeDto) {
    return this.bpService.findAll(query.from, query.to);
  }

  @Get('stats')
  async getStats(@Query() query: DateRangeDto) {
    return this.bpService.getStats(query.from, query.to);
  }

  @Get('latest')
  async getLatest() {
    return this.bpService.getLatest();
  }
}
