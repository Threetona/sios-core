import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  CreateVjetSetupDetailDto,
  CreateVjetSetupDto,
} from './create-vjet-setup.dto';
import { IsString } from 'class-validator';

export class UpdateVjetSetupDto extends PartialType(CreateVjetSetupDto) {
  @ApiPropertyOptional({
    description: 'Updated by',
    example: 'John Doe',
  })
  @IsString()
  updatedBy?: string;
}

export class UpdateVjetSetupDetailDto extends PartialType(
  CreateVjetSetupDetailDto,
) {}
