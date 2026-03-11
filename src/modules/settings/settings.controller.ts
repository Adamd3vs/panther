import { Body, Controller, Get, Put } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { UpdateServerConfigDto } from './dto/update-server-config.dto';

@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get('server')
  async getServerConfig() {
    return this.settingsService.getServerConfig();
  }

  @Put('server')
  async updateServerConfig(@Body() dto: UpdateServerConfigDto) {
    return this.settingsService.updateServerConfig(dto);
  }
}
