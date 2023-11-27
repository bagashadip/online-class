import { Test, TestingModule } from '@nestjs/testing';
import { TeacherOrganizationsController } from './teacher-organizations.controller';
import { TeacherOrganizationsService } from './teacher-organizations.service';

describe('TeacherOrganizationsController', () => {
  let controller: TeacherOrganizationsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TeacherOrganizationsController],
      providers: [TeacherOrganizationsService],
    }).compile();

    controller = module.get<TeacherOrganizationsController>(
      TeacherOrganizationsController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
