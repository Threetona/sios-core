import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor(private configService: ConfigService) {
    // Gunakan getter dengan default value untuk menghindari undefined
    const nodeEnv = configService.get<string>('NODE_ENV') || 'development';
    const isProduction = nodeEnv === 'production';

    super({
      log: isProduction
        ? ['warn', 'error']
        : ['query', 'info', 'warn', 'error'],
      errorFormat: isProduction ? 'minimal' : 'pretty',
      datasources: {
        db: {
          url: configService.get<string>('DATABASE_URL'), // Pastikan DATABASE_URL tersedia
        },
      },
    });
  }

  async onModuleInit() {
    await this.$connect();
    // console.log('Connected to database successfully');
  }

  async onModuleDestroy() {
    await this.$disconnect();
    // console.log('Disconnected from database');
  }

  // Fixed cleanDatabase method
  async cleanDatabase() {
    const nodeEnv = this.configService.get<string>('NODE_ENV') || 'development';

    if (nodeEnv === 'production') {
      console.log('Database cleaning skipped in production');
      return;
    }

    console.log('Cleaning database...');

    try {
      // Hapus data secara berurutan mengikuti constraint foreign key
      const transaction = await this.$transaction([
        this.formRequestDtl.deleteMany(),
        this.formRequestHdr.deleteMany(),
        this.patternDetail.deleteMany(),
        this.patternHeader.deleteMany(),
      ]);

      console.log('Database cleaned successfully');
      return transaction;
    } catch (error) {
      console.error('Error cleaning database:', error);
      throw error;
    }
  }

  /**
   * Extended clean method with table existence check
   */
  async safeCleanDatabase() {
    const nodeEnv = this.configService.get<string>('NODE_ENV') || 'development';

    if (nodeEnv === 'production') {
      console.log('Database cleaning skipped in production');
      return;
    }

    console.log('Safely cleaning database...');

    try {
      // Buat array operations yang aman
      const operations = [];

      // Cek dan tambahkan operasi delete hanya untuk table yang ada
      if (this.formRequestDtl)
        operations.push(this.formRequestDtl.deleteMany());
      if (this.formRequestHdr)
        operations.push(this.formRequestHdr.deleteMany());
      if (this.patternDetail) operations.push(this.patternDetail.deleteMany());
      if (this.patternHeader) operations.push(this.patternHeader.deleteMany());

      if (operations.length === 0) {
        console.log('No tables found to clean');
        return;
      }

      const transaction = await this.$transaction(operations);
      console.log(`Cleaned ${operations.length} tables successfully`);
      return transaction;
    } catch (error) {
      console.error('Error during safe database cleaning:', error);
      throw error;
    }
  }
}
