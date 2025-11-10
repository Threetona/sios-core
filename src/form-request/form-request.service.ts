import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFormRequestDto } from './dto/create-form-request.dto';
import {
  UpdateFormRequestDetailDto,
  UpdateFormRequestDto,
} from './dto/update-form-request.dto';
import { Logger } from '@nestjs/common';

@Injectable()
export class FormRequestService {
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

  /**
   * Generate FR-PATTERN-001, FR-PATTERN-002, etc menggunakan Database Sequence
   */
  async generateNextRequestNo(prismaTx?: any): Promise<{ requestNo: string }> {
    const tx = prismaTx || this.prisma;

    const lastRequest = await tx.formRequestHdr.findFirst({
      where: {
        requestNo: {
          startsWith: 'FR-PATTERN-',
        },
      },
      orderBy: {
        requestNo: 'desc',
      },
      select: {
        requestNo: true,
      },
    });

    let nextNumber = 1;

    if (lastRequest && lastRequest.requestNo) {
      // Extract number dari FR-PATTERN-001
      const matches = lastRequest.requestNo.match(/FR-PATTERN-(\d+)/);
      if (matches && matches[1]) {
        nextNumber = parseInt(matches[1]) + 1;
      }
    }

    // Format 3 digit dengan leading zeros
    const formattedNumber = nextNumber.toString().padStart(3, '0');

    return {
      requestNo: `FR-PATTERN-${formattedNumber}`,
    };
  }

  /**
   * Create form request dengan auto-generated requestNo dengan metode transaction
   */
  async create(createFormRequestDto: CreateFormRequestDto) {
    return await this.prisma.$transaction(async (tx) => {
      // Generate requestNo yang unique
      const { requestNo } = await this.generateNextRequestNo();

      const { details, ...formRequestData } = createFormRequestDto;

      // Create dengan requestNo yang sudah digenerate
      return await tx.formRequestHdr.create({
        data: {
          ...formRequestData,
          requestNo,
          buyerIDs: formRequestData.buyerIDs,
          productIDs: formRequestData.productIDs,
          status: formRequestData.status || 'Draft',
          details: details
            ? {
                create: details.map((detail) => ({
                  description: detail.description,
                  patternId: detail.patternId,
                  isApproved: detail.isApproved || false,
                })),
              }
            : undefined,
        },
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
      });
    });
  }

  async createOld(createFormRequestDto: CreateFormRequestDto) {
    const { details, ...formRequestData } = createFormRequestDto;

    // Check if requestNo already exists
    const existing = await this.prisma.formRequestHdr.findUnique({
      where: { requestNo: formRequestData.requestNo },
    });

    if (existing) {
      throw new NotFoundException(
        `Request with number ${formRequestData.requestNo} already exists`,
      );
    }

    return this.prisma.formRequestHdr.create({
      data: {
        ...formRequestData,
        buyerIDs: formRequestData.buyerIDs,
        productIDs: formRequestData.productIDs,
        status: formRequestData.status || 'Draft',
        details: details
          ? {
              create: details.map((detail) => ({
                description: detail.description,
                patternId: detail.patternId,
                isApproved: detail.isApproved || false,
              })),
            }
          : undefined,
      },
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
    });
  }

  async findAll() {
    return this.prisma.formRequestHdr.findMany({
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
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    try {
      // ⚠️ INI YANG PENTING: Validasi input SEBELUM query database
      this.sanitizeAndValidateId(id);

      const formRequest = await this.prisma.formRequestHdr.findUnique({
        where: { id },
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
      });

      if (!formRequest) {
        // ⚠️ JANGAN expose ID user dalam error message
        throw new NotFoundException('Resource not found');
      }

      return formRequest;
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

  async findOneDetails(id: string, formReqId: string) {
    try {
      this.sanitizeAndValidateId(id);
      this.sanitizeAndValidateId(formReqId);
      // formRequestHdrId
      const formRequestDetail = await this.prisma.formRequestDtl.findUnique({
        where: { id, formRequestHdrId: formReqId },
        include: {
          formRequestHdr: false,
        },
      });

      if (!formRequestDetail) {
        throw new NotFoundException('Form request detail not found');
      }

      return formRequestDetail;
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

  // Advanced service dengan include relations
  async findByFiltersWithRelations(filters: {
    buyerIds?: string[];
    productIds?: string[];
  }) {
    try {
      const { buyerIds, productIds } = filters;

      // Validasi minimal satu filter
      if (
        (!buyerIds || buyerIds.length === 0) &&
        (!productIds || productIds.length === 0)
      ) {
        throw new BadRequestException(
          'At least one filter (buyerIds or productIds) is required',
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

      const whereClause =
        conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      const query = `
      SELECT
        hdr.*,
        COALESCE(
          json_agg(
            json_build_object(
              'id', dtl.id,
              'formRequestHdrId', dtl."formRequestHdrId",
              'description', dtl.description,
              'patternId', dtl."patternId",
              'isApproved', dtl."isApproved",
              'pattern', json_build_object(
                'id', pat.id,
                'patternName', pat."patternName",
                'version', pat.version,
                'isActive', pat."isActive",
                'createdAt', pat."createdAt",
                'updatedAt', pat."updatedAt",
                'details', COALESCE(pat_dtl.details, '[]'::json)
              )
            )
          ) FILTER (WHERE dtl.id IS NOT NULL),
          '[]'::json
        ) as details
      FROM "FormRequestHdr" hdr
      LEFT JOIN "FormRequestDtl" dtl ON dtl."formRequestHdrId" = hdr.id
      LEFT JOIN "PatternHeader" pat ON pat.id = dtl."patternId"
      LEFT JOIN (
        SELECT
          "patternHeaderId",
          json_agg(
            json_build_object(
              'id', pd.id,
              'patternHeaderId', pd."patternHeaderId",
              'sequence', pd.sequence,
              'token', pd.token,
              'description', pd.description,
              'ruleJSON', pd."ruleJSON"
            )
          ) as details
        FROM "PatternDetail" pd
        GROUP BY pd."patternHeaderId"
      ) pat_dtl ON pat_dtl."patternHeaderId" = pat.id
      ${whereClause}
      GROUP BY hdr.id
      ORDER BY hdr."createdAt" DESC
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

  async update(id: string, updateFormRequestDto: UpdateFormRequestDto) {
    this.sanitizeAndValidateId(id); // Validasi ID
    await this.findOne(id); // Check if exists

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { details: _, ...formRequestData } = updateFormRequestDto;

    return this.prisma.formRequestHdr.update({
      where: { id },
      data: {
        ...formRequestData,
        buyerIDs: formRequestData.buyerIDs,
        productIDs: formRequestData.productIDs,
      },
      include: {
        details: {
          include: {
            pattern: true,
          },
        },
      },
    });
  }

  async updateFormRequestWithDetails(
    formReqId: string,
    updateDto: UpdateFormRequestDto,
  ) {
    try {
      const { details, ...formRequestData } = updateDto;

      const result = await this.prisma.$transaction(async (tx) => {
        // 1. Update header
        await tx.formRequestHdr.update({
          where: { id: formReqId },
          data: {
            ...formRequestData,
            buyerIDs: formRequestData.buyerIDs,
            productIDs: formRequestData.productIDs,
          },
        });

        // 2. Get existing details untuk comparison
        const existingDetails = await tx.formRequestDtl.findMany({
          where: { formRequestHdrId: formReqId },
        });

        const existingDetailIds = existingDetails.map((d) => d.id);
        const incomingDetailIds = details
          .filter((d: any) => d.id && d.id !== '')
          .map((d: any) => d.id);

        // 3. Delete removed details
        const detailsToDelete = existingDetailIds.filter(
          (id) => !incomingDetailIds.includes(id),
        );

        if (detailsToDelete.length > 0) {
          await tx.formRequestDtl.deleteMany({
            where: {
              id: { in: detailsToDelete },
              formRequestHdrId: formReqId,
            },
          });
        }

        // 4. Update/Create details
        const detailOperations = details.map((detail: any) => {
          if (
            detail.id &&
            detail.id !== '' &&
            existingDetailIds.includes(detail.id)
          ) {
            // Update existing
            return tx.formRequestDtl.update({
              where: { id: detail.id },
              data: {
                description: detail.description,
                patternId: detail.patternId,
                isApproved: detail.isApproved,
              },
            });
          } else {
            // Create new (ignore client-side temporary IDs)
            const { ...createData } = detail; // Remove temporary ID
            console.log(createData);

            return tx.formRequestDtl.create({
              data: {
                ...createData,
                formRequestHdrId: formReqId,
              },
            });
          }
        });

        await Promise.all(detailOperations);

        // Return final data
        return tx.formRequestHdr.findUnique({
          where: { id: formReqId },
          include: {
            details: {
              include: {
                pattern: {
                  include: {
                    details: true,
                  },
                },
              },
              //   orderBy: { createdAt: 'asc' },
            },
          },
        });
      });

      return result;
    } catch (error) {
      console.error('Error in updateFormRequestWithDetails:', error);
      throw new Error('Failed to update form request with details');
    }
  }

  async remove(id: string) {
    this.sanitizeAndValidateId(id);

    return this.prisma.$transaction(async (tx) => {
      // Check existence dalam transaction
      const existing = await tx.formRequestHdr.findUnique({ where: { id } });
      if (!existing) throw new Error('Data not found');

      // Hapus details lalu header
      await tx.formRequestDtl.deleteMany({
        where: { formRequestHdrId: id },
      });

      return tx.formRequestHdr.delete({
        where: { id },
      });
    });
  }

  async removeOld(id: string) {
    this.sanitizeAndValidateId(id); // Validasi ID
    await this.findOne(id); // Check if exists

    // Hapus details terlebih dahulu karena ada constraint foreign key
    await this.prisma.formRequestDtl.deleteMany({
      where: { formRequestHdrId: id },
    });

    return this.prisma.formRequestHdr.delete({
      where: { id },
    });
  }

  async removeDetail(id: string, formReqId: string) {
    this.sanitizeAndValidateId(id); // Validasi formReqId
    await this.findOne(formReqId); // Check if header exists

    return this.prisma.formRequestDtl.delete({
      where: {
        id,
        formRequestHdrId: formReqId,
      },
    });
  }

  async findByRequestNo(requestNo: string) {
    const formRequest = await this.prisma.formRequestHdr.findUnique({
      where: { requestNo },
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
    });

    if (!formRequest) {
      throw new NotFoundException(
        `FormRequest with number ${requestNo} not found`,
      );
    }

    return formRequest;
  }

  async updateStatus(id: string, status: string) {
    this.sanitizeAndValidateId(id); // Validasi formReqId
    await this.findOne(id);

    return this.prisma.formRequestHdr.update({
      where: { id },
      data: { status },
      include: {
        details: {
          include: {
            pattern: true,
          },
        },
      },
    });
  }

  // Method untuk update details
  async updateDetails(
    id: string,
    formReqId: string,
    details: UpdateFormRequestDetailDto,
  ) {
    this.sanitizeAndValidateId(id); // Validasi formReqId
    await this.findOneDetails(id, formReqId); // Check if header exists

    await this.prisma.formRequestDtl.update({
      where: {
        id,
        formRequestHdrId: formReqId,
      },
      data: {
        description: details.description,
        patternId: details.patternId,
        isApproved: details.isApproved,
      },
    });

    return this.prisma.formRequestHdr.findUnique({
      where: {
        id: formReqId,
      },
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
    });
  }
}
