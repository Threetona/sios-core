import { Module } from '@nestjs/common';
import { FormRequestService } from './form-request.service';
import { FormRequestController } from './form-request.controller';

@Module({
  controllers: [FormRequestController],
  providers: [FormRequestService],
})
export class FormRequestModule {}
