import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { XMLParser } from 'fast-xml-parser';
import * as iconv from 'iconv-lite';

import { CameraEntity } from './entities/camera.entity';
import { UpdateCameraDto } from './dto/update-camera.dto';
import { SettingsService } from '../settings/settings.service';

@Injectable()
export class CamerasService {
  constructor(
    @InjectRepository(CameraEntity)
    private readonly cameraRepository: Repository<CameraEntity>,
    private readonly settingsService: SettingsService,
  ) {}

  private buildListUrl(baseUrl: string, username: string, password: string) {
    const base = baseUrl.replace(/\/$/, '');
    return `${base}/camera/list.cgi?id=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}&method=get`;
  }

  /**
   * Fetch camera list from server CGI (XML + EUC-KR)
   * URL: {baseUrl}/camera/list.cgi?id=...&password=...&method=get
   */
  async syncFromServer() {
    const { data: config } = await this.settingsService.getServerConfig();
    const url = this.buildListUrl(
      config.serverBaseUrl,
      config.serverUsername,
      config.serverPassword,
    );

    let response: Response;
    try {
      response = await fetch(url);
    } catch (err) {
      throw new BadRequestException(
        `Failed to connect to server: ${(err as Error).message}`,
      );
    }

    if (!response.ok) {
      throw new BadRequestException(
        `Server returned error: ${response.status} ${response.statusText}`,
      );
    }

    let xmlText: string;
    try {
      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      xmlText = iconv.decode(buffer, 'euc-kr');
    } catch (err) {
      throw new BadRequestException(
        `Failed to decode server response: ${(err as Error).message}`,
      );
    }

    let parsed: Record<string, unknown>;
    try {
      const parser = new XMLParser({
        ignoreAttributes: false,
        parseTagValue: true,
        trimValues: true,
      });
      parsed = parser.parse(xmlText) as Record<string, unknown>;
    } catch (err) {
      throw new BadRequestException(
        `Failed to parse XML: ${(err as Error).message}`,
      );
    }

    // Try multiple possible XML structures
    const cameraList = (parsed?.CameraList ??
      parsed?.cameraList ??
      parsed?.response ??
      parsed?.Response ??
      parsed) as Record<string, unknown> | undefined;

    let rawItems: unknown =
      cameraList?.CameraListItem ??
      cameraList?.cameraListItem ??
      (cameraList as Record<string, unknown>)?.CameraList ??
      (cameraList as Record<string, unknown>)?.cameraList ??
      cameraList?.Camera ??
      cameraList?.camera ??
      cameraList?.Item ??
      cameraList?.item ??
      cameraList?.list;

    // If rawItems is object with CameraListItem inside — array is there
    // 2 levels: rawItems = { CameraList: { CameraListItem: [...] } }
    if (rawItems && typeof rawItems === 'object' && !Array.isArray(rawItems)) {
      const r = rawItems as Record<string, unknown>;
      const inner =
        r.CameraListItem ??
        r.cameraListItem ??
        (r.CameraList as Record<string, unknown> | undefined)?.CameraListItem ??
        (r.cameraList as Record<string, unknown> | undefined)?.cameraListItem ??
        r.Camera ??
        r.camera;
      if (inner) rawItems = inner;
    }

    if (!rawItems) {
      const topKeys = parsed ? Object.keys(parsed) : [];
      const sample = JSON.stringify(parsed, null, 2).substring(0, 800);
      throw new BadRequestException(
        `Camera list not found in XML. Root keys found: [${topKeys.join(', ')}]. Sample: ${sample}`,
      );
    }

    const items = Array.isArray(rawItems) ? rawItems : [rawItems];
    const cameras: CameraEntity[] = [];

    for (let i = 0; i < items.length; i++) {
      const raw = items[i] as Record<string, unknown>;

      const channel =
        this.extractNumber(raw, 'Channel', 'channel', 'ch', 'Key') ?? i + 1;

      const name =
        this.extractString(raw, 'Name', 'name', 'Title') ?? `Camera ${channel}`;

      const rtspUrl =
        this.extractString(raw, 'RTSP_URL1', 'RTSP_URL', 'rtspUrl', 'url') ??
        null;

      const enableVal = this.extractNumber(raw, 'Enable', 'enable');
      const enabled = enableVal === undefined ? true : enableVal === 1;

      let camera = await this.cameraRepository.findOne({
        where: { channel },
      });

      if (!camera) {
        camera = this.cameraRepository.create({
          channel,
          name,
          rtspUrl: rtspUrl ?? undefined,
          enabled,
          rawData: raw,
          displayOrder: i,
        });
      } else {
        camera.name = name;
        camera.enabled = enabled;
        camera.rawData = raw;
        camera.displayOrder = i;
        if (rtspUrl) {
          camera.rtspUrl = rtspUrl;
        }
      }

      await this.cameraRepository.save(camera);
      cameras.push(camera);
    }

    return {
      success: true,
      message: `${cameras.length} cameras synced`,
      data: cameras,
    };
  }

  private extractNumber(
    obj: Record<string, unknown>,
    ...keys: string[]
  ): number | undefined {
    for (const k of keys) {
      const v = obj[k];
      if (typeof v === 'number' && !Number.isNaN(v)) return v;
      if (typeof v === 'string') {
        const n = parseInt(v, 10);
        if (!Number.isNaN(n)) return n;
      }
    }
    return undefined;
  }

  private extractString(
    obj: Record<string, unknown>,
    ...keys: string[]
  ): string | null {
    for (const k of keys) {
      const v = obj[k];
      if (typeof v === 'string' && v) return v;
      if (typeof v === 'number') return String(v);
    }
    return null;
  }

  async findAll() {
    const cameras = await this.cameraRepository.find({
      order: { displayOrder: 'ASC', channel: 'ASC' },
    });
    return { success: true, data: cameras };
  }

  async findTree() {
    const cameras = await this.cameraRepository.find({
      where: { enabled: true },
      order: { displayOrder: 'ASC', channel: 'ASC' },
    });
    const tree = cameras.map((c) => ({
      id: c.id,
      channel: c.channel,
      name: c.name,
      rtspUrl: c.rtspUrl,
      children: [],
    }));
    return { success: true, data: tree };
  }

  async findOne(id: number) {
    const camera = await this.cameraRepository.findOne({ where: { id } });
    if (!camera) {
      throw new NotFoundException(`Camera #${id} not found`);
    }
    return { success: true, data: camera };
  }

  async update(id: number, dto: UpdateCameraDto) {
    const camera = await this.cameraRepository.findOne({ where: { id } });
    if (!camera) {
      throw new NotFoundException(`Camera #${id} not found`);
    }
    Object.assign(camera, dto);
    const updated = await this.cameraRepository.save(camera);
    return {
      success: true,
      message: 'Camera updated',
      data: updated,
    };
  }
}
