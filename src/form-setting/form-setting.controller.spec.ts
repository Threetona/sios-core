import { Test, TestingModule } from '@nestjs/testing';
import { FormSettingController } from './form-setting.controller';
import { FormSettingService } from './form-setting.service';

describe('FormSettingController', () => {
  let controller: FormSettingController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FormSettingController],
      providers: [FormSettingService],
    }).compile();

    controller = module.get<FormSettingController>(FormSettingController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
