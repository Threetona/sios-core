// import { PartialType } from '@nestjs/mapped-types';
import { IsString } from 'class-validator';
import {
  CreateFormRequestDetailDto,
  CreateFormRequestDto,
} from './create-form-request.dto';
import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';

export class UpdateFormRequestDto extends PartialType(CreateFormRequestDto) {
  // Optional: Anda bisa override specific properties dengan Swagger decorators
  @ApiPropertyOptional({ description: 'Updated status', example: 'Approved' })
  status?: string;

  @ApiPropertyOptional({
    description: 'Updated remark',
    example: 'Status changed to approved',
  })
  remark?: string;

  @ApiPropertyOptional({
    description: 'Updated by',
    example: 'John Doe',
  })
  @IsString()
  updatedBy?: string;
}

export class UpdateFormRequestDetailDto extends PartialType(
  CreateFormRequestDetailDto,
) {}
