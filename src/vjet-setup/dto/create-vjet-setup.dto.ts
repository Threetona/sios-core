import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { VjetSetupDetailEntity } from '../entities/vjet-setup.entity';

export class CreateVjetSetupDetailDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    description: 'Vjet Setup Header ID for validation',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  })
  vjetSetupHdrId: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Determine where the data is located in which row',
    example: '0000',
  })
  position?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Determine where the data is located in which column',
    example: '025',
  })
  line?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    description: 'The data will be forwarded to the machine.',
    example: 'PD:10.12.25',
  })
  dataText?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Factors that determine how data is collected',
    example: 'Manual',
  })
  trigerField?: string;

  @IsBoolean()
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Characters colon',
    example: false,
    default: false,
  })
  isColon: boolean;

  @IsBoolean()
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Characters slash',
    example: false,
    default: false,
  })
  isSlash: boolean;

  @IsBoolean()
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Characters space',
    example: false,
    default: false,
  })
  isSpace: boolean;

  @IsBoolean()
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Characters dash',
    example: false,
    default: false,
  })
  isDash: boolean;

  @IsBoolean()
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Characters dot',
    example: false,
    default: false,
  })
  isDot: boolean;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ description: 'Is characters Dot', default: 0 })
  sequence: number;
}

export class CreateVjetSetupDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    description: 'Form Request Header ID for validation',
    example: 'uuid-here',
  })
  formRequestHdrId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    description: 'Font Size',
    example: '00',
  })
  fontSize: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Status',
    example: 'Release',
    default: 'Trial',
  })
  status: string;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({
    description: 'Machine Number',
    example: 1,
  })
  machineNumber: number;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({
    description: 'Filler Number',
    example: 1,
  })
  fillerNumber: number;

  //   @IsArray()
  //   @IsNotEmpty()
  //   @ApiProperty({
  //     description: 'Array of buyer IDs',
  //     type: [String],
  //     example: ['BUYER-001', 'BUYER-002'],
  //   })
  //   @Expose()
  //   @Transform(({ value }) => (Array.isArray(value) ? value : []))
  //   buyerIDs: any[];

  //   @IsArray()
  //   @IsNotEmpty()
  //   @ApiProperty({
  //     description: 'Array of product IDs',
  //     type: [String],
  //     example: ['PROD-001', 'PROD-002'],
  //   })
  //   @Expose()
  //   @Transform(({ value }) => (Array.isArray(value) ? value : []))
  //   productIDs: any[];

  @ApiPropertyOptional({
    description: 'Created by',
    example: 'John Doe',
  })
  @IsString()
  createdBy?: string;

  @IsArray()
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Vjet Setup details',
    type: [CreateVjetSetupDetailDto],
  })
  details?: VjetSetupDetailEntity[];
}
