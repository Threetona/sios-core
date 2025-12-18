import { Test, TestingModule } from '@nestjs/testing';
import { VjetSetupService } from './vjet-setup.service';

describe('VjetSetupService', () => {
  let service: VjetSetupService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [VjetSetupService],
    }).compile();

    service = module.get<VjetSetupService>(VjetSetupService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
