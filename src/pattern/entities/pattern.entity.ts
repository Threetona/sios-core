import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PatternEntity {
  @ApiProperty({ description: 'Unique identifier', example: 'uuid-here' })
  id: string;

  @ApiProperty({ description: 'Pattern name', example: 'Product Code Pattern' })
  patternName: string;

  @ApiPropertyOptional({ description: 'Pattern version', example: '1.0' })
  version?: string;

  @ApiProperty({ description: 'Active status', example: true })
  isActive: boolean;

  @ApiProperty({ description: 'Created date' })
  createdAt: Date;

  @ApiProperty({ description: 'Updated date' })
  updatedAt: Date;

  @ApiPropertyOptional({ description: 'Pattern details' })
  details?: PatternDetailEntity[];
}

export class PatternDetailEntity {
  @ApiProperty({ description: 'Unique identifier' })
  id: string;

  @ApiProperty({ description: 'Pattern header ID' })
  patternHeaderId: string;

  @ApiProperty({ description: 'Sequence number', example: 1 })
  sequence: number;

  @ApiProperty({ description: 'Token', example: 'TT' })
  token: string;

  @ApiPropertyOptional({ description: 'Description', example: 'Product Type' })
  description?: string;

  @ApiPropertyOptional({
    description: 'Validation rules',
    example: { minLength: 2, maxLength: 2 },
  })
  ruleJSON?: any;
}
