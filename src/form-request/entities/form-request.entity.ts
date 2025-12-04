import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class FormRequestEntity {
  @ApiProperty({ description: 'Unique identifier', example: 'uuid-here' })
  id: string;

  @ApiProperty({ description: 'Request number', example: 'FR-2024-001' })
  requestNo: string;

  @ApiProperty({ description: 'Requester department', example: 'WTP' })
  requesterDept: string;

  @ApiPropertyOptional({
    description: 'Approver department',
    example: 'WTP',
  })
  approverDept?: string;

  @ApiPropertyOptional({
    description: 'Approver department',
    example: 'QAD',
  })
  approverDept2: string;

  @ApiPropertyOptional({
    description: 'Approver department',
    example: 'IT',
  })
  approverDept3: string;

  @ApiPropertyOptional({
    description: 'Approver department',
    example: 'IT',
  })
  approverDept4: string;

  @ApiPropertyOptional({
    description: 'Approver department',
    example: 'IT',
  })
  approverDept5: string;

  @ApiProperty({ description: 'Status', example: 'Draft' })
  status: string;

  @ApiProperty({
    description: 'Buyer IDs',
    type: [String],
    example: ['B001', 'B002'],
  })
  buyerIDs: any[];

  @ApiProperty({
    description: 'Product IDs',
    type: [String],
    example: ['P001', 'P002'],
  })
  productIDs: any[];

  @ApiPropertyOptional({ description: 'Remark', example: 'Urgent request' })
  remark?: string;

  @ApiProperty({ description: 'Created by', example: 'Alice' })
  createdBy: string;

  @ApiProperty({ description: 'Created date' })
  createdAt: Date;

  @ApiProperty({ description: 'Updated by', example: 'John Doe' })
  updatedBy: string;

  @ApiProperty({ description: 'Updated date' })
  updatedAt: Date;

  @ApiPropertyOptional({ description: 'Form request details' })
  details?: FormRequestDetailEntity[];
}

export class FormRequestDetailEntity {
  @ApiProperty({ description: 'Unique identifier' })
  id: string;

  @ApiProperty({ description: 'Form request header ID' })
  formRequestHdrId: string;

  @ApiPropertyOptional({ description: 'Description' })
  description?: string;

  @ApiPropertyOptional({ description: 'Pattern ID' })
  patternId?: string;

  @ApiProperty({ description: 'Approval status', default: false })
  isApproved: boolean;
}
