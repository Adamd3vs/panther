import { Controller, Get } from '@nestjs/common';
import { HealthService } from './health.service';

@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get('db')
  async checkDb() {
    return this.healthService.checkDatabase();
  }

  @Get('databases')
  async getDatabases() {
    return this.healthService.getDatabases();
  }

  @Get('tables')
  async getTables() {
    return this.healthService.getTables();
  }
}