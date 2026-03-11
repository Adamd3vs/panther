import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ServerConfigEntity } from './entities/server-config.entity';
import { UpdateServerConfigDto } from './dto/update-server-config.dto';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(ServerConfigEntity)
    private readonly serverConfigRepository: Repository<ServerConfigEntity>,
  ) {}

  async getServerConfig() {
    let config = await this.serverConfigRepository.findOne({
      where: { id: 1 },
    });

    if (!config) {
      config = this.serverConfigRepository.create({
        serverBaseUrl: 'http://192.168.1.5',
        serverUsername: 'admin',
        serverPassword: 'admin',
        rtspPort: 554,
        webPort: 80,
      });
      await this.serverConfigRepository.save(config);
    }

    return {
      success: true,
      data: config,
    };
  }

  async updateServerConfig(dto: UpdateServerConfigDto) {
    let config = await this.serverConfigRepository.findOne({
      where: { id: 1 },
    });

    if (!config) {
      config = this.serverConfigRepository.create({
        serverBaseUrl: 'http://192.168.1.5',
        serverUsername: 'admin',
        serverPassword: 'admin',
        rtspPort: 554,
        webPort: 80,
      });
      await this.serverConfigRepository.save(config);
    }

    Object.assign(config, dto);
    const updated = await this.serverConfigRepository.save(config);

    return {
      success: true,
      message: 'Server settings updated',
      data: updated,
    };
  }
}
