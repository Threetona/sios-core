import { Test, TestingModule } from '@nestjs/testing';
import { VjetSetupController } from './vjet-setup.controller';
import { VjetSetupService } from './vjet-setup.service';

describe('VjetSetupController', () => {
  let controller: VjetSetupController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [VjetSetupController],
      providers: [VjetSetupService],
    }).compile();

    controller = module.get<VjetSetupController>(VjetSetupController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
