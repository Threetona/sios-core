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

@ApiTags('Pattern') // ✅ Fixed: "Pettern" → "Pattern"
@Controller('pattern')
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
  update(@Param('id') id: string, @Body() updatePatternDto: UpdatePatternDto) {
    return this.patternService.update(id, updatePatternDto);
  }

  @Patch(':id/toggle-status')
  @ApiOperation({ summary: 'Toggle pattern active status' })
  @ApiOkResponse({
    description: 'Pattern status successfully toggled',
    type: PatternEntity,
  })
  @ApiResponse({ status: 404, description: 'Pattern not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiParam({ name: 'id', type: String, description: 'Pattern UUID' })
  toggleStatus(@Param('id') id: string) {
    return this.patternService.toggleStatus(id);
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
