import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';
import {
  IsString,
  IsArray,
  IsOptional,
  IsNotEmpty,
  IsBoolean,
} from 'class-validator';

export class CreateFormRequestDetailDto {
  @Expose()
  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Detail description',
    example: 'Electronic products with standard coding',
  })
  description?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Pattern ID for validation',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  })
  patternId?: string;

  @IsBoolean()
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Approval status',
    example: false,
    default: false,
  })
  isApproved?: boolean;
}

export class CreateFormRequestDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    description: 'Unique request number',
    example: 'FR-2024-001',
  })
  requestNo: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    description: 'Requester department',
    example: 'Purchasing Department',
  })
  requesterDept: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Approver department',
    example: 'WTP Department',
  })
  approverDept?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Approver department',
    example: 'QA Department',
  })
  approverDept2: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Approver department',
    example: 'IT Department',
  })
  approverDept3: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Approver department',
    example: 'IT Department',
  })
  approverDept4: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Approver department',
    example: 'IT Department',
  })
  approverDept5: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Request status',
    example: 'Draft',
    default: 'Draft',
  })
  status?: string;

  @IsArray()
  @IsNotEmpty()
  @ApiProperty({
    description: 'Array of buyer IDs',
    type: [String],
    example: ['BUYER-001', 'BUYER-002'],
  })
  @Expose()
  @Transform(({ value }) => (Array.isArray(value) ? value : []))
  buyerIDs: any[];

  @IsArray()
  @IsNotEmpty()
  @ApiProperty({
    description: 'Array of product IDs',
    type: [String],
    example: ['PROD-001', 'PROD-002'],
  })
  @Expose()
  @Transform(({ value }) => (Array.isArray(value) ? value : []))
  productIDs: any[];

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Additional remarks',
    example: 'Urgent request for Q1 2024',
  })
  remark?: string;

  @ApiPropertyOptional({
    description: 'Updated by',
    example: 'John Doe',
  })
  @IsString()
  createdBy?: string;

  @IsArray()
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Form request details',
    type: [CreateFormRequestDetailDto],
  })
  details?: CreateFormRequestDetailDto[];
}
