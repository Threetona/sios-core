import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CreateVjetSetupDto } from './dto/create-vjet-setup.dto';
import { UpdateVjetSetupDto } from './dto/update-vjet-setup.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class VjetSetupService {
  private readonly logger = new Logger(VjetSetupService.name);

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

  async create(createVjetSetupDto: CreateVjetSetupDto) {
    return await this.prisma.$transaction(async (tx) => {
      const { details, ...vjetSetupData } = createVjetSetupDto;

      return await tx.vjetSetupHdr.create({
        data: {
          ...vjetSetupData,
          details: details
            ? {
                create: details.map((detail) => ({
                  vjetSetupHdrId: detail.vjetSetupHdrId,
                  position: detail.position,
                  line: detail.line,
                  dataText: detail.dataText,
                  trigerField: detail.trigerField,
                  isColon: detail.isColon || false,
                  isSlash: detail.isSlash || false,
                  isSpace: detail.isSpace || false,
                })),
              }
            : undefined,
        },
        include: {
          details: true,
        },
      });
    });
  }

  async findAll() {
    return this.prisma.$transaction(async (tx) => {
      return await tx.vjetSetupHdr.findMany({
        include: {
          details: true,
          formRequest: {
            include: {
              details: {
                include: {
                  pattern: {
                    include: {
                      details: true,
                    },
                  },
                },
              },
            },
          },
        },
      });
    });
  }

  async findOne(id: string) {
    return this.prisma.$transaction(async (tx) => {
      try {
        this.sanitizeAndValidateId(id);

        const VjetSetup = await tx.vjetSetupHdr.findUnique({
          where: { id },
          include: {
            details: true,
          },
        });

        if (!VjetSetup) {
          // ⚠️ JANGAN expose ID user dalam error message
          throw new NotFoundException('Resource not found');
        }

        return VjetSetup;
      } catch (error) {
        // Log error untuk internal debugging
        this.logger.error(
          `Error fetching Vjet Setup: ${error.message}`,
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
    });
  }

  async findByFiltersWithMCFL(machine: number, filler: number) {
    return this.prisma.$transaction(async (tx) => {
      try {
        const VjetSetup = await tx.vjetSetupHdr.findFirst({
          where: { machineNumber: machine, fillerNumber: filler },
          include: {
            details: true,
            formRequest: {
              include: {
                details: {
                  include: {
                    pattern: {
                      include: {
                        details: true,
                      },
                    },
                  },
                },
              },
            },
          },
        });

        if (!VjetSetup) {
          // ⚠️ JANGAN expose ID user dalam error message
          throw new NotFoundException('Resource not found');
        }

        return VjetSetup;
      } catch (error) {
        // Log error untuk internal debugging
        this.logger.error(
          `Error fetching Vjet Setup: ${error.message}`,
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
    });
  }

  async findByFiltersWithRelations(filters: {
    buyerIds?: string[];
    productIds?: string[];
    machineNumber?: number[];
    fillerNumber?: number[];
  }) {
    try {
      const { buyerIds, productIds, machineNumber, fillerNumber } = filters;

      // Validasi minimal satu filter
      if (
        (!buyerIds || buyerIds.length === 0) &&
        (!productIds || productIds.length === 0) &&
        (!machineNumber || machineNumber.length === 0) &&
        (!fillerNumber || fillerNumber.length === 0)
      ) {
        throw new BadRequestException(
          'At least one filter (buyerIds or productIds or machine number or filler number) is required',
        );
      }

      // Build conditions dengan parameterized query
      const conditions: string[] = [];
      const parameters: any[] = [];
      let paramCount = 0;

      if (buyerIds && buyerIds.length > 0) {
        paramCount++;
        conditions.push(`hdr."buyerIDs" @> $${paramCount}::jsonb`);
        parameters.push(JSON.stringify(buyerIds));
      }

      if (productIds && productIds.length > 0) {
        paramCount++;
        conditions.push(`hdr."productIDs" @> $${paramCount}::jsonb`);
        parameters.push(JSON.stringify(productIds));
      }

      if (machineNumber && machineNumber.length > 0) {
        paramCount++;
        conditions.push(`hdr."machineNumber" @> $${paramCount}::jsonb`);
        parameters.push(JSON.stringify(machineNumber));
      }

      if (fillerNumber && fillerNumber.length > 0) {
        paramCount++;
        conditions.push(`hdr."fillerNumber" @> $${paramCount}::jsonb`);
        parameters.push(JSON.stringify(fillerNumber));
      }

      const whereClause =
        conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      const query = `
        SELECT
            hdr.*,
            COALESCE(
                json_agg(
                    json_build_object(
                        'id', vsd.id,
                        'vjetSetupHdrId', vsd."vjetSetupHdrId",
                        'position', vsd."position",
                        'line', vsd."line",
                        'dataText', vsd."dataText",
                        'trigerField', vsd."trigerField",
                        'isColon', vsd."isColon",
                        'isSlash', vsd."isSlash",
                        'isSpace', vsd."isSpace"
                    )
                    ORDER BY vsd."position", vsd."line"
                ) FILTER (WHERE vsd.id IS NOT NULL),
                '[]'::json
            ) AS vjet_setup_details,
            -- Data FormRequestHdr dengan detailnya
            CASE
                WHEN frh.id IS NOT NULL THEN
                    json_build_object(
                        'id', frh.id,
                        'requesterDept', frh."requesterDept",
                        'approverDept2', frh."approverDept2",
                        'approverDept3', frh."approverDept3",
                        'approverDept4', frh."approverDept4",
                        'approverDept5', frh."approverDept5",
                        'status', frh."status",
                        'buyerIDs', frh."buyerIDs",
                        'productIDs', frh."productIDs",
                        'details', COALESCE(
                            (
                                SELECT json_agg(
                                    json_build_object(
                                    'id', frd.id,
                                        'formRequestHdrId', frd."formRequestHdrId",
                                        'description', frd."description",
                                        'patternId', frd."patternId",
                                        'isApproved', frd."isApproved",
                                        'patternHeader', CASE
                                            WHEN ph.id IS NOT NULL THEN
                                                json_build_object(
                                                    'id', ph.id,
                                                    'patternName', ph."patternName",
                                                    'version', ph."version",
                                                    'isActive', ph."isActive",
                                                    'patternDetail', CASE
                                                        WHEN ph.id IS NOT NULL THEN
                                                            json_build_object(
                                                                'id', pd.id,
                                                                'patternHeaderId', pd."patternHeaderId",
                                                                'sequence', pd."sequence",
                                                                'token', pd."token",
                                                                'description', pd."description",
                                                                'ruleJSON', pd."ruleJSON"
                                                                -- tambahkan field lain dari PatternHeader
                                                            )
                                                        ELSE NULL
                                                    END
                                                )
                                            ELSE NULL
                                        END
                                    )
                                    ORDER BY frd.id
                                )
                                FROM "FormRequestDtl" frd
                                LEFT JOIN "PatternHeader" ph ON ph.id = frd."patternId" AND ph."isActive" IS NOT FALSE
                                LEFT JOIN "PatternDetail" pd ON pd."patternHeaderId" = ph.id
                                WHERE frd."formRequestHdrId" = frh.id
                            ),
                            '[]'::json
                        )
                    )
                ELSE NULL
            END AS form_request
        FROM
            "VjetSetupHdr" hdr
            LEFT JOIN "VjetSetupDtl" vsd ON vsd."vjetSetupHdrId" = hdr.id
            LEFT JOIN "FormRequestHdr" frh ON frh.id = hdr."formRequestHdrId"
            ${whereClause}
        GROUP BY
            hdr.id, frh.id
        ORDER BY
            hdr."createdAt" DESC
    `;

      const results = await this.prisma.$queryRawUnsafe(query, ...parameters);
      return results;
    } catch (error) {
      console.error('Search query error:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to search form requests');
    }
  }

  async update(vjetSetupHdrId: string, updateDto: UpdateVjetSetupDto) {
    try {
      const { details, ...vjetSetupData } = updateDto;

      const result = await this.prisma.$transaction(async (tx) => {
        await tx.vjetSetupHdr.update({
          where: { id: vjetSetupHdrId },
          data: {
            ...vjetSetupData,
          },
        });

        const existingDetails = await tx.vjetSetupDtl.findMany({
          where: { vjetSetupHdrId },
        });

        const existingDetailIds = existingDetails.map((d) => d.id);
        const incomingDetailIds = details
          .filter((d: any) => d.id && d.id !== '')
          .map((d: any) => d.id);

        const detailsToDelete = existingDetailIds.filter(
          (id) => !incomingDetailIds.includes(id),
        );

        if (detailsToDelete.length > 0) {
          await tx.vjetSetupDtl.deleteMany({
            where: {
              id: { in: detailsToDelete },
              vjetSetupHdrId,
            },
          });
        }

        const detailOperations = details.map((detail: any) => {
          if (
            detail.id &&
            detail.id !== '' &&
            existingDetailIds.includes(detail.id)
          ) {
            return tx.vjetSetupDtl.update({
              where: { id: detail.id },
              data: {
                vjetSetupHdrId: detail.vjetSetupHdrId,
                position: detail.position,
                line: detail.line,
                dataText: detail.dataText,
                trigerField: detail.trigerField,
                isColon: detail.isColon || false,
                isSlash: detail.isSlash || false,
                isSpace: detail.isSpace || false,
              },
            });
          } else {
            const { ...createData } = detail;

            return tx.vjetSetupDtl.create({
              data: {
                ...createData,
                vjetSetupHdrId,
              },
            });
          }
        });

        await Promise.all(detailOperations);

        return tx.vjetSetupHdr.findUnique({
          where: { id: vjetSetupHdrId },
          include: { details: true },
        });
      });

      return result;
    } catch (error) {
      // Log error untuk internal debugging
      this.logger.error(
        `Error fetching Vjet Setup: ${error.message}`,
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

  async remove(id: string) {
    try {
      this.sanitizeAndValidateId(id);

      return this.prisma.$transaction(async (tx) => {
        const existing = await tx.vjetSetupHdr.findUnique({ where: { id } });

        if (!existing) throw new Error('Data bot found');

        await tx.vjetSetupDtl.deleteMany({ where: { vjetSetupHdrId: id } });

        return tx.vjetSetupHdr.delete({ where: { id } });
      });
    } catch (error) {
      // Log error untuk internal debugging
      this.logger.error(
        `Error fetching Vjet Setup: ${error.message}`,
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
}
