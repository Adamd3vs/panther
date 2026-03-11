import { IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateServerConfigDto {
  @IsOptional()
  @IsString()
  serverBaseUrl?: string;

  @IsOptional()
  @IsString()
  serverUsername?: string;

  @IsOptional()
  @IsString()
  serverPassword?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  rtspPort?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  webPort?: number;
}
