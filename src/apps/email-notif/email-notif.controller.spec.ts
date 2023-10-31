import { Test, TestingModule } from '@nestjs/testing';
import { EmailNotifController } from './email-notif.controller';
import { EmailNotifService } from './email-notif.service';

describe('EmailNotifController', () => {
  let controller: EmailNotifController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EmailNotifController],
      providers: [EmailNotifService],
    }).compile();

    controller = module.get<EmailNotifController>(EmailNotifController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
