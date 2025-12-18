import { Module } from '@nestjs/common';
import { VjetSetupService } from './vjet-setup.service';
import { VjetSetupController } from './vjet-setup.controller';

@Module({
  controllers: [VjetSetupController],
  providers: [VjetSetupService],
})
export class VjetSetupModule {}
