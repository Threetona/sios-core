import { Test, TestingModule } from '@nestjs/testing';
import { FormRequestService } from './form-request.service';

describe('FormRequestService', () => {
  let service: FormRequestService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FormRequestService],
    }).compile();

    service = module.get<FormRequestService>(FormRequestService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
