import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseFilters,
  Query,
  BadRequestException,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { FormSettingService } from './form-setting.service';
import { CreateFormSettingDto } from './dto/create-form-setting.dto';
import { UpdateFormSettingDto } from './dto/update-form-setting.dto';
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
import { SecurityExceptionFilter } from '../config/security-exception.filter';
import {
  ApprovalLevelEntity,
  FormSettingEntity,
} from './entities/form-setting.entity';

@ApiTags('Form Settings')
@Controller('form-setting')
@UseFilters(SecurityExceptionFilter)
@ApiKey()
export class FormSettingController {
  constructor(private readonly formSettingService: FormSettingService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new form setting' })
  @ApiCreatedResponse({
    description: 'Form setting successfully created',
    type: FormSettingEntity,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiBody({ type: CreateFormSettingDto })
  create(@Body() createFormSettingDto: CreateFormSettingDto) {
    return this.formSettingService.create(createFormSettingDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all form setting' })
  @ApiOkResponse({
    description: 'List of all form setting',
    type: [FormSettingEntity],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findAll() {
    return this.formSettingService.findAll();
  }

  @Get('approval-level')
  @ApiOperation({ summary: 'Search approval level' })
  @ApiOkResponse({
    description: 'List of all form setting',
    type: [FormSettingEntity],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findAllApprovalLevel() {
    return this.formSettingService.findAllApprovalLevel();
  }

  @Get('search-approvers')
  @ApiOperation({ summary: 'Search one/all approval level' })
  @ApiOkResponse({
    description: 'List of all form setting',
    type: [FormSettingEntity],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async searchApprovers(@Query('personalId') personalId?: string) {
    const personalIdsArray = personalId
      ? this.parseAndValidateIds(personalId, 'personal')
      : undefined;

    if (!personalIdsArray?.length && !personalIdsArray?.length) {
      throw new BadRequestException(
        'At least one filter personalId is required',
      );
    }

    return this.formSettingService.searchByPersonnelId(personalIdsArray);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get form setting by ID' })
  @ApiOkResponse({
    description: 'Form request levels', // ✅ Fixed description
    type: FormSettingEntity,
  })
  @ApiResponse({ status: 404, description: 'Form setting not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiParam({ name: 'id', type: String, description: 'Form setting UUID' })
  findOne(@Param('id') id: string) {
    return this.formSettingService.findOne(id);
  }

  @Get('approval-level/:id/:formSettingId')
  @ApiOperation({ summary: 'Get form request by setting number' })
  @ApiOkResponse({
    description: 'Form request levels', // ✅ Fixed description
    type: FormSettingEntity,
  })
  @ApiResponse({ status: 404, description: 'Form setting not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'level-uuid',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'parent-uuid',
  })
  findOneApprovalLevel(
    @Param('id') id: string,
    @Param('formSettingId') formSettingId: string,
  ) {
    return this.formSettingService.findOneApprovalLevel(id, formSettingId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update form setting' })
  @ApiOkResponse({
    // ✅ Changed to ApiOkResponse (PATCH usually returns 200)
    description: 'Form request successfully updated',
    type: FormSettingEntity,
  })
  @ApiResponse({ status: 404, description: 'Form setting not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiParam({ name: 'id', type: String, description: 'Form Setting UUID' })
  @ApiBody({ type: UpdateFormSettingDto })
  update(
    @Param('id') id: string,
    @Body() updateFormSettingDto: UpdateFormSettingDto,
  ) {
    return this.formSettingService.updateWithValidation(
      id,
      updateFormSettingDto,
    );
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete form setting' })
  @ApiResponse({
    status: 200,
    description: 'Form setting successfully deleted',
    type: FormSettingEntity,
  })
  @ApiResponse({ status: 404, description: 'Form setting not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiParam({ name: 'id', type: String, description: 'Form Setting UUID' })
  remove(@Param('id') id: string) {
    return this.formSettingService.remove(id);
  }

  @Delete('app-levels/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete approval levels' })
  @ApiResponse({
    status: 200,
    description: 'Approval levels successfully deleted',
    type: ApprovalLevelEntity,
  })
  @ApiResponse({ status: 404, description: 'Approval levels not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiParam({ name: 'id', type: String, description: 'Approval levels UUID' })
  removeLevels(@Param('id') id: string) {
    return this.formSettingService.removeLevels(id);
  }

  private parseAndValidateIds(
    idsString: string,
    context?: 'personal' | string,
  ): string[] {
    if (!idsString || typeof idsString !== 'string') {
      return [];
    }

    const ids = idsString
      .split(',')
      .map((id) => id.trim())
      .filter((id) => id.length > 0);

    for (const id of ids) {
      // 1. Length validation
      if (id.length < 2 || id.length > 50) {
        throw new BadRequestException(
          `${context ?? 'ID'} length must be between 2-50 characters: ${id}`,
        );
      }

      // 2. Dangerous characters (excludes hyphen)
      const dangerousChars = /[\;\'\`\"\\\/\*\#\$\&\|\<\>\(\)\{\}\[\]\=\+\?\%]/;
      if (dangerousChars.test(id)) {
        throw new BadRequestException(
          `Invalid characters in ${context ?? 'ID'}: ${id}`,
        );
      }

      // 3. SQL keywords with word boundary
      const sqlKeywords = [
        'SELECT',
        'INSERT',
        'UPDATE',
        'DELETE',
        'DROP',
        'CREATE',
        'ALTER',
        'UNION',
        'JOIN',
        'WHERE',
        'FROM',
        'TABLE',
        'DATABASE',
        'SCRIPT',
        'OR',
        'AND',
        'NOT',
        'EXEC',
        'EXECUTE',
        'SCRIPT',
        'VARCHAR',
      ];
      const hasSqlKeyword = sqlKeywords.some((keyword) =>
        new RegExp(`\\b${keyword}\\b`, 'i').test(id),
      );
      if (hasSqlKeyword) {
        throw new BadRequestException(
          `Suspicious pattern detected in ${context ?? 'ID'}: ${id}`,
        );
      }

      // 4. Allowed pattern (letters, numbers, hyphen, underscore, dot)
      const allowedPattern = /^[A-Z0-9\-_\.]+$/i;
      if (!allowedPattern.test(id)) {
        throw new BadRequestException(
          `Invalid ${context ?? 'ID'} format. Only letters, numbers, hyphens, underscores and dots are allowed: ${id}`,
        );
      }
    }

    return ids;
  }
}
