import { Controller, Get, Post } from '@nestjs/common';
import { ImportService } from './import.service';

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
  async fullImport() {
    await this.importService.clearAll();
    return this.importService.importAll();
  }
}
