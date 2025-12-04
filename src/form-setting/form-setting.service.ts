import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFormSettingDto } from './dto/create-form-setting.dto';
import { UpdateFormSettingDto } from './dto/update-form-setting.dto';
import { FormRequestService } from '../form-request/form-request.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class FormSettingService {
  private readonly logger = new Logger(FormRequestService.name);

  constructor(private prisma: PrismaService) {}

  // security logging - TANPA IP untuk sekarang
  private logSecurityEvent(event: string, id: string): void {
    this.logger.warn(`SECURITY: ${event} - ID: ${id}`, 'SecurityMonitor');
  }

  private isValidUUID(uuid: string): boolean {
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(uuid);
  }

  private sanitizeAndValidateId(id: string): void {
    // Decode URL encoded characters untuk pemeriksaan yang lebih thorough
    let decodedId: string;
    try {
      decodedId = decodeURIComponent(id);
    } catch {
      decodedId = id;
    }

    // 1. Check for null bytes - INI YANG KRITIS!
    if (id.includes('\0') || id.includes('%00') || decodedId.includes('\0')) {
      this.logSecurityEvent('Null byte detected', id);
      throw new BadRequestException('Invalid ID format');
    }

    // 2. Check for SQL injection patterns
    const sqlInjectionPatterns = [
      /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|UNION|EXEC|ALTER|CREATE|TRUNCATE)\b)/i,
      /('|"|;|--|\/\*|\*\/|\\\*|\\\?)/,
      /(\b(OR|AND)\b\s+\d+\s*=\s*\d+)/i,
    ];

    for (const pattern of sqlInjectionPatterns) {
      if (pattern.test(id) || pattern.test(decodedId)) {
        this.logSecurityEvent('SQL injection attempt', id);
        throw new BadRequestException('Invalid ID format');
      }
    }

    // 3. Check for path traversal (termasuk encoded versions)
    const pathTraversalPatterns = [
      /\.\.\//,
      /\.\.\\/,
      /\/etc\/passwd/,
      /\\windows\\/i,
    ];

    for (const pattern of pathTraversalPatterns) {
      if (pattern.test(id) || pattern.test(decodedId)) {
        this.logSecurityEvent('Path traversal attempt', id);
        throw new BadRequestException('Invalid ID format');
      }
    }

    // 4. Check for XSS attempts
    const xssPatterns = [
      /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
      /javascript:/gi,
      /on\w+\s*=/gi,
      /<iframe/gi,
      /<img/gi,
      /alert\(/gi,
    ];

    for (const pattern of xssPatterns) {
      if (pattern.test(id) || pattern.test(decodedId)) {
        this.logSecurityEvent('XSS attempt', id);
        throw new BadRequestException('Invalid ID format');
      }
    }

    // 5. Check length (prevent buffer overflow attempts)
    if (id.length > 36) {
      this.logSecurityEvent('Oversized ID attempt', id);
      throw new BadRequestException('ID too long');
    }

    // 6. Validate UUID format
    if (!this.isValidUUID(id)) {
      this.logSecurityEvent('Invalid UUID format', id);
      throw new BadRequestException('Invalid UUID format');
    }
  }

  async create(createFormSettingDto: CreateFormSettingDto) {
    return await this.prisma.$transaction(async (tx) => {
      const { approvalLevels, ...formData } = createFormSettingDto;

      return await tx.formSetting.create({
        data: {
          ...formData,
          approvalLevels: {
            create: approvalLevels,
          },
        },
        include: {
          approvalLevels: true,
        },
      });
    });
  }

  async findAll() {
    return await this.prisma.$transaction(async (tx) => {
      return await tx.formSetting.findMany({
        include: {
          approvalLevels: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    });
  }

  async findAllApprovalLevel() {
    return await this.prisma.$transaction(async (tx) => {
      return await tx.approvalLevel.findMany({
        orderBy: {
          level: 'asc',
        },
      });
    });
  }

  async findOne(id: string) {
    try {
      this.sanitizeAndValidateId(id);
      const formSetting = await this.prisma.formSetting.findUnique({
        where: { id },
        include: { approvalLevels: true },
      });
      if (!formSetting) {
        this.logSecurityEvent('Form setting not found', id);
        throw new NotFoundException('Form setting not found');
      }
      return formSetting;
    } catch (error) {
      // Log error untuk internal debugging
      this.logger.error(
        `Error fetching form request: ${error.message}`,
        error.stack,
      );

      // Jika error sudah berupa HttpException (BadRequest, NotFound), re-throw
      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }

      // Untuk error lainnya, throw generic internal error
      throw new InternalServerErrorException(
        'An error occurred while processing your request',
      );
    }
  }

  async findOneApprovalLevel(id: string, formSettingId: string) {
    try {
      this.sanitizeAndValidateId(id);
      this.sanitizeAndValidateId(formSettingId);
      const approvalLevel = await this.prisma.approvalLevel.findUnique({
        where: { id, formSettingId },
      });
      if (!approvalLevel) {
        this.logSecurityEvent('Form setting not found', formSettingId);
        throw new NotFoundException('Form setting not found');
      }
      return approvalLevel;
    } catch (error) {
      // Log error untuk internal debugging
      this.logger.error(
        `Error fetching form request: ${error.message}`,
        error.stack,
      );

      // Jika error sudah berupa HttpException (BadRequest, NotFound), re-throw
      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }

      // Untuk error lainnya, throw generic internal error
      throw new InternalServerErrorException(
        'An error occurred while processing your request',
      );
    }
  }

  async searchByPersonnelId(personnelIds: string[]) {
    if (!personnelIds || personnelIds.length === 0) {
      throw new BadRequestException('At least one personnelId is required');
    }

    return await this.prisma.formSetting.findMany({
      where: {
        approvalLevels: {
          some: {
            OR: personnelIds.map((personnelId) => ({
              approvers: {
                has: personnelId,
              },
            })),
          },
        },
      },
      include: {
        approvalLevels: {
          //   select: { id: true, level: true, approvers: true },
          where: {
            OR: personnelIds.map((personnelId) => ({
              approvers: {
                has: personnelId,
              },
            })),
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async update(id: string, updateFormSettingDto: UpdateFormSettingDto) {
    this.sanitizeAndValidateId(id); // Validations ID
    await this.findOne(id); // Check if exists

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { approvalLevels: _, ...formSettingData } = updateFormSettingDto;

    return await this.prisma.formSetting.update({
      where: { id },
      data: {
        ...formSettingData,
      },
      include: {
        approvalLevels: true,
      },
    });
  }

  // Atau alternatif dengan validasi dan rollback otomatis
  async updateWithValidation(
    id: string,
    updateFormSettingDto: UpdateFormSettingDto,
  ) {
    this.sanitizeAndValidateId(id);

    const existingData = await this.findOne(id);
    const { approvalLevels, ...formSettingData } = updateFormSettingDto;

    try {
      return await this.prisma.$transaction(async (tx) => {
        // 1. Validasi totalApprovals jika ada di update
        if (formSettingData.totalApprovals !== undefined) {
          this.validateTotalApprovals(formSettingData.totalApprovals);
        }

        // 2. Update data utama form setting
        await tx.formSetting.update({
          where: { id },
          data: formSettingData,
        });

        // 3. Hanya proses approvalLevels jika ada di DTO
        if (approvalLevels !== undefined) {
          // Validasi approvalLevels jika ada
          if (approvalLevels.length > 0) {
            this.validateApprovalLevels(approvalLevels);

            // Validasi konsistensi dengan totalApprovals jika keduanya ada
            if (formSettingData.totalApprovals !== undefined) {
              this.validateApprovalLevelsConsistency(
                approvalLevels,
                formSettingData.totalApprovals,
              );
            } else {
              // Gunakan totalApprovals dari existing data jika tidak diupdate
              this.validateApprovalLevelsConsistency(
                approvalLevels,
                existingData.totalApprovals,
              );
            }
          }

          // Hapus yang lama
          await tx.approvalLevel.deleteMany({
            where: { formSettingId: id },
          });

          // Buat yang baru jika ada
          if (approvalLevels.length > 0) {
            await tx.approvalLevel.createMany({
              data: approvalLevels.map((level) => ({
                ...level,
                formSettingId: id,
              })),
            });
          }
        }

        // 4. Return data yang sudah diupdate
        return await tx.formSetting.findUnique({
          where: { id },
          include: {
            approvalLevels: true,
          },
        });
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        throw new BadRequestException('Failed to update form setting');
      }
      throw error;
    }
  }

  async remove(id: string) {
    this.sanitizeAndValidateId(id);
    return this.prisma.$transaction(async (tx) => {
      // Check existence
      const existing = await tx.formSetting.findUnique({ where: { id } });
      if (!existing) {
        this.logSecurityEvent('Form setting not found for deletion', id);
        throw new NotFoundException('Form setting not found');
      }

      // Delete related approval levels first due to foreign key constraints
      await tx.approvalLevel.deleteMany({
        where: { formSettingId: id },
      });

      // Then delete the form setting
      return await tx.formSetting.delete({
        where: { id },
      });
    });
  }

  async removeLevels(id: string) {
    try {
      this.sanitizeAndValidateId(id);
      return this.prisma.$transaction(async (tx) => {
        const existing = tx.approvalLevel.findUnique({ where: { id } });

        if (!existing) {
          this.logSecurityEvent('Form setting not found for deletion', id);
          throw new NotFoundException('Form setting not found');
        }

        await tx.approvalLevel.delete({
          where: { id },
        });

        const result = await tx.formSetting.findMany();

        return { message: 'Delete Level Approavls Successfully', data: result };
      });
    } catch (error) {
      // Log error untuk internal debugging
      this.logger.error(
        `Error fetching form request: ${error.message}`,
        error.stack,
      );

      // Jika error sudah berupa HttpException (BadRequest, NotFound), re-throw
      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }

      // Untuk error lainnya, throw generic internal error
      throw new InternalServerErrorException(
        'An error occurred while processing your request',
      );
    }
  }

  // Helper method untuk validasi
  private validateTotalApprovals(totalApprovals: number) {
    if (totalApprovals < 1) {
      throw new BadRequestException('totalApprovals must be at least 1');
    }
  }

  private validateApprovalLevels(approvalLevels: any[]) {
    // Validasi unique levels
    const levels = approvalLevels.map((level) => level.level);
    const uniqueLevels = [...new Set(levels)];

    if (levels.length !== uniqueLevels.length) {
      throw new BadRequestException(
        'Approval levels must have unique level numbers',
      );
    }

    // Validasi level sequence
    const sortedLevels = [...uniqueLevels].sort((a, b) => a - b);
    for (let i = 0; i < sortedLevels.length; i++) {
      if (sortedLevels[i] !== i + 1) {
        throw new BadRequestException(
          'Approval levels must be sequential starting from 1',
        );
      }
    }

    // Validasi setiap level
    approvalLevels.forEach((level) => {
      if (!level.department || typeof level.department !== 'string') {
        throw new BadRequestException(
          `Level ${level.level}: department is required and must be a string`,
        );
      }

      if (!Array.isArray(level.approvers)) {
        throw new BadRequestException(
          `Level ${level.level}: approvers must be an array`,
        );
      }

      if (typeof level.required !== 'boolean') {
        throw new BadRequestException(
          `Level ${level.level}: required must be a boolean`,
        );
      }
    });
  }

  private validateApprovalLevelsConsistency(
    approvalLevels: any[],
    totalApprovals: number,
  ) {
    if (approvalLevels.length !== totalApprovals) {
      throw new BadRequestException(
        `Number of approval levels (${approvalLevels.length}) ` +
          `must match totalApprovals (${totalApprovals})`,
      );
    }
  }
}
