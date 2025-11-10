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
  Query,
  BadRequestException,
  UseFilters,
} from '@nestjs/common';
import { FormRequestService } from './form-request.service';
import { CreateFormRequestDto } from './dto/create-form-request.dto';
import { UpdateFormRequestDto } from './dto/update-form-request.dto';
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
import { FormRequestEntity } from './entities/form-request.entity';
import { SecurityExceptionFilter } from '../config/security-exception.filter';

@ApiTags('Form Request')
@Controller('form-request')
@UseFilters(SecurityExceptionFilter)
@ApiKey()
export class FormRequestController {
  constructor(private readonly formRequestService: FormRequestService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new form request' })
  @ApiCreatedResponse({
    description: 'Form request successfully created',
    type: FormRequestEntity,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiBody({ type: CreateFormRequestDto })
  create(@Body() createFormRequestDto: CreateFormRequestDto) {
    return this.formRequestService.create(createFormRequestDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all form requests' })
  @ApiOkResponse({
    description: 'List of all form requests',
    type: [FormRequestEntity],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findAll() {
    return this.formRequestService.findAll();
  }

  @Get('generate-request-no')
  @ApiOperation({ summary: 'Get form request by request number' })
  @ApiOkResponse({
    description: 'Generate Request Number', // ✅ Fixed description
    type: FormRequestEntity,
  })
  @ApiResponse({ status: 404, description: 'Form request not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  generateRequestNo() {
    // return this.formRequestService.generateNextRequestNo();
    return this.formRequestService.generateNextRequestNo();
  }

  @Get('search')
  async search(
    @Query('buyerIds') buyerIds?: string,
    @Query('productIds') productIds?: string,
  ) {
    const buyerIdsArray = buyerIds
      ? this.parseAndValidateIds(buyerIds, 'buyer')
      : undefined;
    const productIdsArray = productIds
      ? this.parseAndValidateIds(productIds, 'product')
      : undefined;

    if (!buyerIdsArray?.length && !productIdsArray?.length) {
      throw new BadRequestException(
        'At least one filter (buyerIds or productIds) is required',
      );
    }

    return this.formRequestService.findByFiltersWithRelations({
      buyerIds: buyerIdsArray,
      productIds: productIdsArray,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get form request by ID' })
  @ApiOkResponse({
    description: 'Form request details', // ✅ Fixed description
    type: FormRequestEntity,
  })
  @ApiResponse({ status: 404, description: 'Form request not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiParam({ name: 'id', type: String, description: 'Form Request UUID' })
  findOne(@Param('id') id: string) {
    return this.formRequestService.findOne(id);
  }

  //   @Get(':id/:formReqId')
  //   @ApiOperation({ summary: 'Get form request details by ID' })
  //   @ApiOkResponse({
  //     description: 'Form request details', // ✅ Fixed description
  //     type: FormRequestEntity,
  //   })
  //   @ApiResponse({ status: 404, description: 'Form request not found' })
  //   @ApiResponse({ status: 401, description: 'Unauthorized' })
  //   @ApiParam({ name: 'id', type: String, description: 'Form Request UUID' })
  //   findOneDetails(
  //     @Param('id') id: string,
  //     @Param('formReqId') formReqId: string,
  //   ) {
  //     return this.formRequestService.findOneDetails(id, formReqId);
  //   }

  @Patch(':id')
  @ApiOperation({ summary: 'Update form request' })
  @ApiOkResponse({
    // ✅ Changed to ApiOkResponse (PATCH usually returns 200)
    description: 'Form request successfully updated',
    type: FormRequestEntity,
  })
  @ApiResponse({ status: 404, description: 'Form request not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiParam({ name: 'id', type: String, description: 'Form Request UUID' })
  @ApiBody({ type: UpdateFormRequestDto })
  update(
    @Param('id') id: string,
    @Body() updateFormRequestDto: UpdateFormRequestDto,
  ) {
    return this.formRequestService.updateFormRequestWithDetails(
      id,
      updateFormRequestDto,
    );
  }

  //   @Patch(':id/:formReqId')
  //   @ApiOperation({ summary: 'Update form request' })
  //   @ApiOkResponse({
  //     // ✅ Changed to ApiOkResponse (PATCH usually returns 200)
  //     description: 'Form request successfully updated',
  //     type: FormRequestDetailEntity,
  //   })
  //   @ApiResponse({ status: 404, description: 'Form request not found' })
  //   @ApiResponse({ status: 401, description: 'Unauthorized' })
  //   @ApiParam({ name: 'id', type: String, description: 'Form Request UUID' })
  //   @ApiBody({ type: UpdateFormRequestDetailDto })
  //   updateDetails(
  //     @Param('id') id: string,
  //     @Param('formReqId') formReqId: string,
  //     @Body() updateFormRequestDetailDto: UpdateFormRequestDetailDto,
  //   ) {
  //     return this.formRequestService.updateDetails(
  //       id,
  //       formReqId,
  //       updateFormRequestDetailDto,
  //     );
  //   }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete form request' })
  @ApiResponse({
    status: 200,
    description: 'Form request successfully deleted',
    type: FormRequestEntity,
  })
  @ApiResponse({ status: 404, description: 'Form request not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiParam({ name: 'id', type: String, description: 'Form Request UUID' })
  remove(@Param('id') id: string) {
    return this.formRequestService.remove(id);
  }

  @Delete(':id/:formReqId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete form request detail' })
  @ApiResponse({
    // ✅ DELETE usually has no response body (204 No Content)
    status: 204,
    description: 'Form request detail successfully deleted',
  })
  @ApiResponse({ status: 404, description: 'Form request not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiParam({ name: 'id', type: String, description: 'Form Request UUID' })
  @ApiParam({
    name: 'formReqId',
    type: String,
    description: 'Form Request Detail UUID',
  })
  removeDetail(@Param('id') id: string, @Param('formReqId') formReqId: string) {
    return this.formRequestService.removeDetail(id, formReqId);
  }

  @Get('by-request-no/:requestNo')
  @ApiOperation({ summary: 'Get form request by request number' })
  @ApiOkResponse({
    description: 'Form request details', // ✅ Fixed description
    type: FormRequestEntity,
  })
  @ApiResponse({ status: 404, description: 'Form request not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiParam({
    name: 'requestNo',
    type: String,
    description: 'Form Request Number',
  })
  findByRequestNo(@Param('requestNo') requestNo: string) {
    return this.formRequestService.findByRequestNo(requestNo);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update form request status' })
  @ApiOkResponse({
    // ✅ Changed to ApiOkResponse
    description: 'Form request status successfully updated',
    type: FormRequestEntity,
  })
  @ApiResponse({ status: 404, description: 'Form request not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiParam({ name: 'id', type: String, description: 'Form Request UUID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', example: 'Approved' },
      },
      required: ['status'], // ✅ Added required
    },
  })
  updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.formRequestService.updateStatus(id, status);
  }

  // Helper method untuk parsing dan validasi
  //   private parseAndValidateIds(idsString: string): string[] {
  //     if (!idsString || typeof idsString !== 'string') {
  //       return [];
  //     }

  //     // const ids = idsString
  //     //   .split(',')
  //     //   .map((id) => id.trim())
  //     //   .filter((id) => id.length > 0);

  //     // // Validasi format IDs (sesuaikan dengan pattern IDs Anda)
  //     // const idPattern = /^[A-Z0-9-]+$/;
  //     // for (const id of ids) {
  //     //   if (!idPattern.test(id)) {
  //     //     throw new BadRequestException(`Invalid ID format: ${id}`);
  //     //   }
  //     // }
  //     const ids = idsString
  //       .split(',')
  //       .map((id) => id.trim())
  //       .filter((id) => id.length > 0);

  //     return ids;
  //   }

  // Jika Anda tahu pattern spesifik untuk buyerIDs dan productIDs
  private parseAndValidateIds(
    idsString: string,
    context?: 'buyer' | 'product' | string,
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
