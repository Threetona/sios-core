import { Module } from '@nestjs/common';
import { FormSettingService } from './form-setting.service';
import { FormSettingController } from './form-setting.controller';

@Module({
  controllers: [FormSettingController],
  providers: [FormSettingService],
})
export class FormSettingModule {}
