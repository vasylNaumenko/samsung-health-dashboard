import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ImportService } from './import.service';
import { ConfirmGuard } from '../../common/guards/confirm.guard';

@Controller('import')
export class ImportController {
  constructor(private readonly importService: ImportService) {}

  @Get('status')
  async getStatus() {
    return this.importService.getStatus();
  }

  @Post('sync')
  async syncData() {
    return this.importService.importAll();
  }

  @Post('full')
  @UseGuards(ConfirmGuard)
  async fullImport() {
    await this.importService.clearAll();
    return this.importService.importAll();
  }
}
