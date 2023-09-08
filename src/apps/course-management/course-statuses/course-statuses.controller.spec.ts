import { Test, TestingModule } from '@nestjs/testing';
import { CourseStatusesController } from './course-statuses.controller';
import { CourseStatusesService } from './course-statuses.service';

describe('CourseStatusesController', () => {
  let controller: CourseStatusesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CourseStatusesController],
      providers: [CourseStatusesService],
    }).compile();

    controller = module.get<CourseStatusesController>(CourseStatusesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
