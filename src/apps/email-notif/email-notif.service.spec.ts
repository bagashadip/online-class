import { Test, TestingModule } from '@nestjs/testing';
import { EmailNotifService } from './email-notif.service';

describe('EmailNotifService', () => {
  let service: EmailNotifService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [EmailNotifService],
    }).compile();

    service = module.get<EmailNotifService>(EmailNotifService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
