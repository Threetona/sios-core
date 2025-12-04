import {
  IsString,
  IsOptional,
  IsBoolean,
  IsArray,
  ValidateNested,
  IsNumber,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePatternDetailDto {
  @ApiProperty({ description: 'Sequence number', example: 1 })
  @IsNumber()
  sequence: number;

  @ApiProperty({ description: 'Pattern token', example: 'TT' })
  @IsString()
  token: string;

  @ApiPropertyOptional({
    description: 'Token description',
    example: 'Product Type Code',
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({
    description: 'Validation rules JSON',
    example: { minLength: 2, maxLength: 2 },
  })
  @IsOptional()
  ruleJSON?: any;
}

export class CreatePatternDto {
  @ApiProperty({ description: 'Pattern name', example: 'Product Code Pattern' })
  @IsString()
  patternName: string;

  @ApiPropertyOptional({ description: 'Pattern version', example: '1.0' })
  @IsString()
  @IsOptional()
  version?: string;

  @ApiPropertyOptional({
    description: 'Active status',
    example: true,
    default: true,
  })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiPropertyOptional({
    description: 'Updated by',
    example: 'John Doe',
  })
  @IsString()
  createdBy?: string;

  @IsArray()
  //   @ValidateNested({ each: true })
  //   @Type(() => CreatePatternDetailDto)
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Pattern details',
    type: [CreatePatternDetailDto],
  })
  details?: CreatePatternDetailDto[];
}
