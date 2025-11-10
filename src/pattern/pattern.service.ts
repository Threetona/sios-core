import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePatternDto } from './dto/create-pattern.dto';
import { UpdatePatternDto } from './dto/update-pattern.dto';

@Injectable()
export class PatternService {
  constructor(private prisma: PrismaService) {}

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

  async update(id: string, updatePatternDto: UpdatePatternDto) {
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

  async toggleStatus(id: string) {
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
