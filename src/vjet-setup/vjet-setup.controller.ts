import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseFilters,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { VjetSetupService } from './vjet-setup.service';
import { CreateVjetSetupDto } from './dto/create-vjet-setup.dto';
import { UpdateVjetSetupDto } from './dto/update-vjet-setup.dto';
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
import { VjetSetupEntity } from './entities/vjet-setup.entity';

@ApiTags('VJET Setup')
@Controller('vjet-setup')
@UseFilters(SecurityExceptionFilter)
@ApiKey()
export class VjetSetupController {
  constructor(private readonly vjetSetupService: VjetSetupService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new Vjet Setup' })
  @ApiCreatedResponse({
    description: 'Vjet Setup successfully created',
    type: VjetSetupEntity,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiBody({ type: CreateVjetSetupDto })
  create(@Body() createVjetSetupDto: CreateVjetSetupDto) {
    return this.vjetSetupService.create(createVjetSetupDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all VJet Setup' })
  @ApiOkResponse({
    description: 'List of all VJet Setup',
    type: [VjetSetupEntity],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findAll() {
    return this.vjetSetupService.findAll();
  }

  //   @Get('search')
  //   async search(
  //     @Query('buyerIds') buyerIds?: string,
  //     @Query('productIds') productIds?: string,
  //     @Query('machineNumber') machineNumber?: string,
  //     @Query('fillerNumber') fillerNumber?: string,
  //   ) {
  //     const buyerIdsArray = buyerIds
  //       ? this.parseAndValidateIds(buyerIds, 'buyer')
  //       : undefined;
  //     const productIdsArray = productIds
  //       ? this.parseAndValidateIds(productIds, 'product')
  //       : undefined;
  //     const machineNumberArray = machineNumber
  //       ? this.parseAndValidateNumbers(machineNumber, 'machine')
  //       : undefined;
  //     const fillerNumberArray = fillerNumber
  //       ? this.parseAndValidateNumbers(fillerNumber, 'filler')
  //       : undefined;

  //     if (
  //       !buyerIdsArray?.length &&
  //       !productIdsArray?.length &&
  //       !machineNumberArray?.length &&
  //       !fillerNumberArray?.length
  //     ) {
  //       throw new BadRequestException(
  //         'At least one filter (buyerIds or productIds) is required',
  //       );
  //     }

  //     return this.vjetSetupService.findByFiltersWithRelations({
  //       buyerIds: buyerIdsArray,
  //       productIds: productIdsArray,
  //       machineNumber: machineNumberArray,
  //       fillerNumber: fillerNumberArray,
  //     });
  //   }

  @Get(':id')
  @ApiOperation({ summary: 'Get VJet Setup by ID' })
  @ApiOkResponse({
    description: 'VJet Setup details',
    type: VjetSetupEntity,
  })
  @ApiResponse({ status: 404, description: 'VJet Setup not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiParam({ name: 'id', type: String, description: 'VJet Setup UUID' })
  findOne(@Param('id') id: string) {
    return this.vjetSetupService.findOne(id);
  }

  @Get(':machine/:filler')
  @ApiOperation({ summary: 'Get VJet Setup by ID' })
  @ApiOkResponse({
    description: 'VJet Setup details',
    type: VjetSetupEntity,
  })
  @ApiResponse({ status: 404, description: 'VJet Setup not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiParam({ name: 'machine', type: String, description: 'Machine Number' })
  @ApiParam({ name: 'filler', type: String, description: 'Filler Number' })
  findByFiltersWithMCFL(
    @Param('machine') machine: number,
    @Param('filler') filler: number,
  ) {
    return this.vjetSetupService.findByFiltersWithMCFL(machine, filler);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update Vjet Setup' })
  @ApiOkResponse({
    // ✅ Changed to ApiOkResponse (PATCH usually returns 200)
    description: 'Vjet Setup successfully updated',
    type: VjetSetupEntity,
  })
  @ApiResponse({ status: 404, description: 'Vjet Setup not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiParam({ name: 'id', type: String, description: 'Vjet Setup UUID' })
  @ApiBody({ type: UpdateVjetSetupDto })
  update(
    @Param('id') id: string,
    @Body() updateVjetSetupDto: UpdateVjetSetupDto,
  ) {
    return this.vjetSetupService.update(id, updateVjetSetupDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete Vjet Setup' })
  @ApiResponse({
    status: 200,
    description: 'Vjet Setup successfully deleted',
    type: VjetSetupEntity,
  })
  @ApiResponse({ status: 404, description: 'Vjet Setup not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiParam({ name: 'id', type: String, description: 'Vjet Setup UUID' })
  remove(@Param('id') id: string) {
    return this.vjetSetupService.remove(id);
  }

  private parseAndValidateIds(
    idsString: string,
    context?: 'buyer' | 'product' | 'filler' | 'machine' | string,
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

  private parseAndValidateNumbers(
    numbersString: string,
    context?: 'machine' | 'filler' | string,
  ): number[] {
    if (!numbersString || typeof numbersString !== 'string') {
      return [];
    }

    const numbers = numbersString
      .split(',')
      .map((num) => num.trim())
      .filter((num) => num.length > 0);

    const result: number[] = [];

    for (const numStr of numbers) {
      // 1. Validasi bahwa string adalah number valid
      if (!/^-?\d+(\.\d+)?$/.test(numStr)) {
        throw new BadRequestException(
          `${context ?? 'Number'} must be a valid number: ${numStr}`,
        );
      }

      // 2. Konversi ke number
      const num = Number(numStr);

      // 3. Validasi bahwa konversi menghasilkan number yang valid
      if (isNaN(num)) {
        throw new BadRequestException(
          `${context ?? 'Number'} is not a valid number: ${numStr}`,
        );
      }

      // 4. Validasi range (sesuaikan dengan kebutuhan Anda)
      if (num < 0) {
        throw new BadRequestException(
          `${context ?? 'Number'} must be positive: ${numStr}`,
        );
      }

      // 5. Untuk machine number biasanya integer
      if (context === 'machine' && !Number.isInteger(num)) {
        throw new BadRequestException(
          `Machine number must be integer: ${numStr}`,
        );
      }

      // 6. Batasan maksimum (sesuaikan)
      if (num > 1000000) {
        // Contoh: maksimum 1 juta
        throw new BadRequestException(
          `${context ?? 'Number'} is too large: ${numStr}`,
        );
      }

      result.push(num);
    }

    return result;
  }
}
