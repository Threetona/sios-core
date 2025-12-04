import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  ValidationPipe,
  BadRequestException,
  UseFilters,
} from '@nestjs/common';
import { PatternService } from './pattern.service';
import { CreatePatternDto } from './dto/create-pattern.dto';
import { UpdatePatternDto } from './dto/update-pattern.dto';
import {
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ApiKey } from '../auth/api-key.decorator';
import { PatternEntity } from './entities/pattern.entity';
import { SecurityExceptionFilter } from 'src/config/security-exception.filter';

@ApiTags('Pattern') // ✅ Fixed: "Pettern" → "Pattern"
@Controller('pattern')
@UseFilters(SecurityExceptionFilter)
@ApiKey()
export class PatternController {
  constructor(private readonly patternService: PatternService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new pattern' }) // ✅ Fixed: "pettern" → "pattern"
  @ApiCreatedResponse({
    description: 'Pattern successfully created', // ✅ Fixed spelling
    type: PatternEntity,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiBody({ type: CreatePatternDto })
  create(@Body() createPatternDto: CreatePatternDto) {
    return this.patternService.create(createPatternDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all patterns' }) // ✅ Fixed: "form requests" → "patterns"
  @ApiOkResponse({
    description: 'List of all patterns', // ✅ Fixed description
    type: [PatternEntity],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findAll() {
    return this.patternService.findAll();
  }

  @Get('active')
  @ApiOperation({ summary: 'Get all active patterns' })
  @ApiOkResponse({
    description: 'List of active patterns',
    type: [PatternEntity],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findActive() {
    return this.patternService.findActive();
  }

  @Get('draft')
  @ApiOperation({ summary: 'Get all draft patterns' })
  @ApiOkResponse({
    description: 'List of draft patterns',
    type: [PatternEntity],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findDraft() {
    return this.patternService.findDraft();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get pattern by ID' })
  @ApiOkResponse({
    description: 'Pattern details',
    type: PatternEntity,
  })
  @ApiResponse({ status: 404, description: 'Pattern not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiParam({ name: 'id', type: String, description: 'Pattern UUID' })
  findOne(@Param('id') id: string) {
    return this.patternService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update pattern' })
  @ApiOkResponse({
    description: 'Pattern successfully updated',
    type: PatternEntity,
  })
  @ApiResponse({ status: 404, description: 'Pattern not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiParam({ name: 'id', type: String, description: 'Pattern UUID' })
  @ApiBody({ type: UpdatePatternDto })
  update(
    @Param('id') id: string,
    @Body(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        exceptionFactory: (errors) => {
          // Custom error message untuk debugging lebih baik
          const messages = errors.map(
            (error) =>
              `${error.property}: ${Object.values(error.constraints).join(', ')}`,
          );
          return new BadRequestException({
            statusCode: 400,
            message: 'Validation failed',
            errors: messages,
            timestamp: new Date().toISOString(),
          });
        },
      }),
    )
    updatePatternDto: UpdatePatternDto,
  ) {
    return this.patternService.update(id, updatePatternDto);
  }

  @Patch('/draft/:id')
  @ApiOperation({ summary: 'Toggle pattern active status' })
  @ApiOkResponse({
    description: 'Pattern status successfully toggled',
    type: PatternEntity,
  })
  @ApiResponse({ status: 404, description: 'Pattern not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiParam({ name: 'id', type: String, description: 'Pattern UUID' })
  toggleStatus(@Param('id') id: string) {
    return this.patternService.draft(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete pattern' })
  @ApiResponse({
    status: 204,
    description: 'Pattern successfully deleted',
  })
  @ApiResponse({ status: 404, description: 'Pattern not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiParam({ name: 'id', type: String, description: 'Pattern UUID' })
  remove(@Param('id') id: string) {
    return this.patternService.remove(id);
  }
}
