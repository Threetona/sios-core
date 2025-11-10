import { Test, TestingModule } from '@nestjs/testing';
import { FormRequestController } from './form-request.controller';
import { FormRequestService } from './form-request.service';

describe('FormRequestController', () => {
  let controller: FormRequestController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FormRequestController],
      providers: [FormRequestService],
    }).compile();

    controller = module.get<FormRequestController>(FormRequestController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
