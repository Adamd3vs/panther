import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CamerasController } from './cameras.controller';
import { CamerasService } from './cameras.service';
import { CameraEntity } from './entities/camera.entity';
import { SettingsModule } from '../settings/settings.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([CameraEntity]),
    SettingsModule,
  ],
  controllers: [CamerasController],
  providers: [CamerasService],
})
export class CamerasModule {}
