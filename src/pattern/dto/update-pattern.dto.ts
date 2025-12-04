import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { CreatePatternDetailDto, CreatePatternDto } from './create-pattern.dto';
import { IsString } from 'class-validator';

export class UpdatePatternDto extends PartialType(CreatePatternDto) {
  @ApiPropertyOptional({
    description: 'Updated by',
    example: 'John Doe',
  })
  @IsString()
  updatedBy?: string;
}

export class UpdatePaternDetailDto extends PartialType(
  CreatePatternDetailDto,
) {}
