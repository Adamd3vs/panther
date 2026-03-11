import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { CamerasService } from './cameras.service';
import { UpdateCameraDto } from './dto/update-camera.dto';

@Controller('cameras')
export class CamerasController {
  constructor(private readonly camerasService: CamerasService) {}

  /** Sync camera list from server CGI (dynamic server) */
  @Post('sync')
  syncFromServer() {
    return this.camerasService.syncFromServer();
  }

  /** Get all cameras */
  @Get()
  findAll() {
    return this.camerasService.findAll();
  }

  /** Tree view (enabled only) */
  @Get('tree')
  findTree() {
    return this.camerasService.findTree();
  }

  /** Get single camera */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.camerasService.findOne(id);
  }

  /** Update camera (name, rtspUrl, enabled, displayOrder) */
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCameraDto,
  ) {
    return this.camerasService.update(id, dto);
  }
}
