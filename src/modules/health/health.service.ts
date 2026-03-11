import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class HealthService {
  constructor(private readonly dataSource: DataSource) {}

  async checkDatabase() {
    const result = await this.dataSource.query('SELECT 1 AS status');
    return {
      success: true,
      message: 'Database connection successful',
      data: result,
    };
  }

  async getDatabases() {
    const result = await this.dataSource.query('SHOW DATABASES');
    return {
      success: true,
      data: result,
    };
  }

  async getTables() {
    const result = await this.dataSource.query('SHOW TABLES');
    return {
      success: true,
      data: result,
    };
  }
}