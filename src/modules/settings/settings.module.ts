import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { SettingsController } from './settings.controller';
import { SettingsService } from './settings.service';
import { ServerConfigEntity } from './entities/server-config.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ServerConfigEntity])],
  controllers: [SettingsController],
  providers: [SettingsService],
  exports: [SettingsService],
})
export class SettingsModule {}
