import { IsOptional, IsArray, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class SearchFormRequestDto {
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Type(() => String)
  buyerIds?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Type(() => String)
  productIds?: string[];
}
