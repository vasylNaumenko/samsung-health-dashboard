import { Controller, Get, Query } from '@nestjs/common';
import { WeightService } from './weight.service';
import { DateRangeDto } from '../../common/dto/query.dto';

@Controller('weight')
export class WeightController {
  constructor(private readonly weightService: WeightService) {}

  @Get()
  async findAll(@Query() query: DateRangeDto) {
    return this.weightService.findAll(query.from, query.to);
  }

  @Get('stats')
  async getStats(@Query() query: DateRangeDto) {
    return this.weightService.getStats(query.from, query.to);
  }

  @Get('latest')
  async getLatest() {
    return this.weightService.getLatest();
  }
}
