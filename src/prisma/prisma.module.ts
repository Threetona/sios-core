import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global() // Global module agar bisa diakses di semua module
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
