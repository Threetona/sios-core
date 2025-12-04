import { IsString } from 'class-validator';
import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  ApprovalLevelDto,
  CreateFormSettingDto,
} from './create-form-setting.dto';

export class UpdateFormSettingDto extends PartialType(CreateFormSettingDto) {
  @ApiPropertyOptional({
    description: 'Updated by',
    example: 'John Doe',
  })
  @IsString()
  updatedBy?: string;
}

export class UpdateApprovalLevelDto extends PartialType(ApprovalLevelDto) {}
