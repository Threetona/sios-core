import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class ApprovalLevelEntity {
  @ApiProperty({ description: 'Unique identifier', example: 'uuid-here' })
  id: string;

  @ApiProperty({ description: 'Level number', example: 1 })
  level: number;

  @ApiProperty({
    description: 'Department responsible for approval',
    example: 'Finance',
  })
  department: string;

  @ApiProperty({
    description: 'List of approver IDs',
    type: [String],
    example: ['APPROVER-001', 'APPROVER-002'],
  })
  approvers: string[];

  @ApiProperty({ description: 'Is this level mandatory?', example: true })
  required: boolean;

  @ApiProperty({
    description: 'Foreign key to FormSetting',
    example: 'form-setting-uuid',
  })
  formSettingId: string;

  @ApiProperty({
    description: 'Creation timestamp',
    example: '2025-12-01T02:09:32.596Z',
  })
  createdAt?: Date;

  @ApiProperty({
    description: 'Last update timestamp',
    example: '2025-12-01T02:09:32.596Z',
  })
  updatedAt?: Date;
}

export class FormSettingEntity {
  @ApiProperty({ description: 'Unique identifier', example: 'uuid-here' })
  id: string;

  @ApiProperty({
    description: 'Requester Department',
    example: 'PIC Department',
  })
  requesterDept: string;

  @ApiProperty({
    description: 'Setting Name',
    example: 'Standard Form Request Setting',
  })
  settingName: string;

  @ApiProperty({
    description: 'Total Approval Levels',
    example: 1,
  })
  totalApprovals: number;

  @ApiProperty({
    description: 'Approval Levels Configuration',
    type: () => [ApprovalLevelEntity],
    example: [
      {
        id: 'level-uuid-1',
        level: 1,
        department: 'Finance',
        approvers: ['APPROVER-001', 'APPROVER-002'],
        required: true,
        formSettingId: 'parent-uuid',
      },
    ],
  })
  @Type(() => ApprovalLevelEntity)
  approvalLevels: ApprovalLevelEntity[];

  @ApiProperty({
    description: 'Allow comments on the form',
    example: true,
  })
  allowComments: boolean;

  @ApiProperty({
    description: 'Automatically approve the form',
    example: false,
  })
  autoApprove: boolean;

  @ApiProperty({
    description: 'Escalation time in hours',
    example: 24,
  })
  escalationTime: number;

  @ApiProperty({
    description: 'Minimum approvers required per level',
    example: 1,
  })
  minApproversPerLevel: number;

  @ApiProperty({
    description: 'Status of the form setting',
    example: 'active',
    enum: ['active', 'inactive', 'draft'],
  })
  status: string;

  @ApiProperty({
    description: 'Updated by',
    example: 'John Doe',
  })
  createdBy?: string;

  @ApiProperty({
    description: 'Creation timestamp',
    example: '2025-12-01T02:09:32.596Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update timestamp',
    example: '2025-12-01T02:09:32.596Z',
  })
  updatedAt: Date;
}
