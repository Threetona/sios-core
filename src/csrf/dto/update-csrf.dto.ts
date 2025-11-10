import { PartialType } from '@nestjs/swagger';
import { CreateCsrfDto } from './create-csrf.dto';

export class UpdateCsrfDto extends PartialType(CreateCsrfDto) {}
