import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePatternDto } from './dto/create-pattern.dto';
import { UpdatePatternDto } from './dto/update-pattern.dto';

@Injectable()
export class PatternService {
  private readonly logger = new Logger(PatternService.name);

  constructor(private prisma: PrismaService) {}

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

  async create(createPatternDto: CreatePatternDto) {
    const { details, ...patternData } = createPatternDto;

    return this.prisma.patternHeader.create({
      data: {
        ...patternData,
        details: details
          ? {
              create: details.map((detail) => ({
                sequence: detail.sequence,
                token: detail.token,
                description: detail.description,
                ruleJSON: detail.ruleJSON,
              })),
            }
          : undefined,
      },
      include: {
        details: {
          orderBy: {
            sequence: 'asc',
          },
        },
      },
    });
  }

  async findAll() {
    return this.prisma.patternHeader.findMany({
      include: {
        details: {
          orderBy: {
            sequence: 'asc',
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const pattern = await this.prisma.patternHeader.findUnique({
      where: { id },
      include: {
        details: {
          orderBy: {
            sequence: 'asc',
          },
        },
      },
    });

    if (!pattern) {
      throw new NotFoundException(`Pattern with ID ${id} not found`);
    }

    return pattern;
  }

  async findActive() {
    return this.prisma.patternHeader.findMany({
      where: { isActive: true },
      include: {
        details: {
          orderBy: {
            sequence: 'asc',
          },
        },
      },
    });
  }

  async findDraft() {
    return this.prisma.patternHeader.findMany({
      where: { isActive: false },
      include: {
        details: {
          orderBy: {
            sequence: 'asc',
          },
        },
      },
    });
  }

  async updateOld(id: string, updatePatternDto: UpdatePatternDto) {
    this.sanitizeAndValidateId(id); // Validations ID
    await this.findOne(id); // Check if exists

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { details: _, ...patternData } = updatePatternDto;

    return this.prisma.patternHeader.update({
      where: { id },
      data: {
        ...patternData,
      },
      include: {
        details: {
          orderBy: {
            sequence: 'asc',
          },
        },
      },
    });
  }

  async update(id: string, updatePatternDto: UpdatePatternDto) {
    this.sanitizeAndValidateId(id); // Validations ID
    await this.findOne(id); // Check if exists

    const { details, ...patternData } = updatePatternDto;

    // Jika ada details, update details
    if (details && details.length > 0) {
      // Hapus details lama
      await this.prisma.patternDetail.deleteMany({
        where: { patternHeaderId: id },
      });
    }

    return this.prisma.patternHeader.update({
      where: { id },
      data: {
        ...patternData,
        details:
          details && details.length > 0
            ? {
                create: details.map((detail) => ({
                  sequence: detail.sequence,
                  token: detail.token,
                  description: detail.description,
                  ruleJSON: detail.ruleJSON,
                })),
              }
            : undefined,
      },
      include: {
        details: {
          orderBy: {
            sequence: 'asc',
          },
        },
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id); // Check if exists

    // Hapus details terlebih dahulu
    await this.prisma.patternDetail.deleteMany({
      where: { patternHeaderId: id },
    });

    return this.prisma.patternHeader.delete({
      where: { id },
    });
  }

  async draft(id: string) {
    const pattern = await this.findOne(id);

    return this.prisma.patternHeader.update({
      where: { id },
      data: { isActive: !pattern.isActive },
      include: {
        details: true,
      },
    });
  }

  async validateAgainstPattern(
    patternId: string,
    data: string,
  ): Promise<{ isValid: boolean; errors: string[] }> {
    const pattern = await this.findOne(patternId);
    const errors: string[] = [];

    // Simple validation logic
    if (!pattern.details || pattern.details.length === 0) {
      return { isValid: true, errors: [] };
    }

    // Implement validation logic based on pattern rules
    // This is simplified - you can implement more complex validation
    let currentIndex = 0;

    for (const detail of pattern.details.sort(
      (a, b) => a.sequence - b.sequence,
    )) {
      const rule = detail.ruleJSON as any;

      if (rule.fixedValue) {
        if (
          data.substring(
            currentIndex,
            currentIndex + rule.fixedValue.length,
          ) !== rule.fixedValue
        ) {
          errors.push(
            `Expected "${rule.fixedValue}" at position ${currentIndex}`,
          );
        }
        currentIndex += rule.fixedValue.length;
      } else if (rule.minLength && rule.maxLength) {
        const segment = data.substring(
          currentIndex,
          currentIndex + rule.maxLength,
        );
        if (segment.length < rule.minLength) {
          errors.push(`Segment too short for ${detail.token}`);
        }
        currentIndex += segment.length;
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}
