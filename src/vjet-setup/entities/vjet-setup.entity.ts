import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CreateVjetSetupDetailDto } from '../dto/create-vjet-setup.dto';

export class VjetSetupEntity {
  @ApiProperty({ description: 'Unique identifier', example: 'uuid-here' })
  id: string;

  @ApiProperty({ description: 'Form Request Header ID', example: 'uuid-here' })
  formRequestHdrId: string;

  @ApiProperty({ description: 'Font Size', example: '00' })
  fontSize: string;

  @ApiPropertyOptional({ description: 'Status', example: 'Trial' })
  status: string;

  @ApiProperty({
    description: 'Machine Number',
    example: 1,
  })
  machineNumber: number;

  @ApiProperty({
    description: 'Filler Number',
    example: 1,
  })
  fillerNumber: number;

  //   @ApiProperty({
  //     description: 'Buyer IDs',
  //     type: [String],
  //     example: ['B001', 'B002'],
  //   })
  //   buyerIDs: any[];

  //   @ApiProperty({
  //     description: 'Product IDs',
  //     type: [String],
  //     example: ['P001', 'P002'],
  //   })
  //   productIDs: any[];

  @ApiProperty({ description: 'Created by', example: 'Alice' })
  createdBy: string;

  @ApiProperty({ description: 'Created date' })
  createdAt: Date;

  @ApiProperty({ description: 'Updated by', example: 'John Doe' })
  updatedBy: string;

  @ApiProperty({ description: 'Updated date' })
  updatedAt: Date;

  @ApiPropertyOptional({
    description: 'VJET Setup details',
    type: [CreateVjetSetupDetailDto],
  })
  details?: VjetSetupDetailEntity[];
}

export class VjetSetupDetailEntity {
  @ApiProperty({ description: 'Unique identifier' })
  id: string;

  @ApiProperty({ description: 'Vjet Setup header ID' })
  vjetSetupHdrId: string;

  @ApiPropertyOptional({ description: 'Position' })
  position?: string;

  @ApiPropertyOptional({ description: 'Line' })
  line?: string;

  @ApiPropertyOptional({ description: 'Data' })
  dataText?: string;

  @ApiPropertyOptional({ description: 'Triger Field' })
  trigerField?: string;

  @ApiPropertyOptional({ description: 'Data Type', default: 'Static' })
  dataType?: string;

  @ApiPropertyOptional({
    description: 'Format',
    example: 'DD.MM.YY, HH:mm, etc.',
  })
  format?: string;

  @ApiProperty({ description: 'Is characters colon', default: false })
  isColon: boolean;

  @ApiProperty({ description: 'Is characters slash', default: false })
  isSlash: boolean;

  @ApiProperty({ description: 'Is characters space', default: false })
  isSpace: boolean;

  @ApiProperty({ description: 'Is characters Dash', default: false })
  isDash: boolean;

  @ApiProperty({ description: 'Is characters Dot', default: false })
  isDot: boolean;

  @ApiPropertyOptional({ description: 'Triger Field' })
  customSeparator?: string;

  @ApiProperty({ description: 'Is characters Dot', default: 0 })
  sequence: number;
}
