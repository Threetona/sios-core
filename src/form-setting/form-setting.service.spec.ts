import { Test, TestingModule } from '@nestjs/testing';
import { FormSettingService } from './form-setting.service';

describe('FormSettingService', () => {
  let service: FormSettingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FormSettingService],
    }).compile();

    service = module.get<FormSettingService>(FormSettingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
