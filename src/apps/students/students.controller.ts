import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { StudentsService } from './students.service';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { ApiExcludeController, ApiOkResponse, getSchemaPath } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CheckPermissions, Permissions, PermissionsGuard } from '@/utils/casl/permissions.guard';
import { DataTableDto } from '@/utils/datatable/datatable.dto';
import { StudentEntity } from './entities/student.entity';

@Controller('students')
@ApiExcludeController()
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Get()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  // @CheckPermissions([Permissions.READ, 'teacher-management:teachers'])
  @ApiOkResponse({
    schema: {
      type: 'object',
      properties: {
        data: {
          $ref: getSchemaPath(StudentEntity)
        },
        total: {
          type: 'number'
        }
      }
    }
  })
  findAll(@Query() query: DataTableDto) {
    return this.studentsService.findAll(query);
  }
  
  @Post()
  create(@Body() createStudentDto: CreateStudentDto) {
    return this.studentsService.create(createStudentDto);
  }

}
