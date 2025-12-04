import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ApprovalLevelDto {
  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({
    description: 'Approval Level Number',
    example: 1,
  })
  level: number;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    description: 'Department for this approval level',
    example: 'IT Department',
  })
  department: string;

  @IsArray()
  @IsNotEmpty()
  @ApiProperty({
    description: 'List of approvers for this level',
    example: ['user1', 'user2', 'user3'],
  })
  approvers: string[];

  @IsBoolean()
  @IsNotEmpty()
  @ApiProperty({
    description: 'Is this approval level required?',
    example: true,
  })
  required: boolean;
}

export class CreateFormSettingDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    description: 'Requester Department',
    example: 'PIC Department',
  })
  requesterDept: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    description: 'Setting Name',
    example: 'Standard Form Request Setting',
  })
  settingName: string;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({
    description: 'Total Approval Levels',
    example: 1,
  })
  totalApprovals: number;

  @IsArray()
  @IsNotEmpty()
  //   @ValidateNested({ each: true })
  //   @Type(() => ApprovalLevelDto)
  @ApiProperty({
    description: 'Approval Levels Configuration',
    type: [ApprovalLevelDto],
  })
  approvalLevels: ApprovalLevelDto[];

  @IsBoolean()
  @IsNotEmpty()
  @ApiProperty({
    description: 'Allow comments on the form',
    example: true,
  })
  allowComments: boolean;

  @IsBoolean()
  @IsNotEmpty()
  @ApiProperty({
    description: 'Automatically approve the form',
    example: false,
  })
  autoApprove: boolean;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({
    description: 'Escalation time in hours',
    example: 24,
  })
  escalationTime: number;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({
    description: 'Minimum approvers required per level',
    example: 1,
  })
  minApproversPerLevel: number;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'Status of the form setting',
    example: 'active',
  })
  status?: string;

  @ApiPropertyOptional({
    description: 'Updated by',
    example: 'John Doe',
  })
  @IsString()
  createdBy?: string;
}
