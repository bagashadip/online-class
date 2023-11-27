import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { DocumentationsService } from './documentations.service';
import { CreateDocumentationDto } from './dto/create-documentation.dto';
import { UpdateDocumentationDto } from './dto/update-documentation.dto';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiTags,
  getSchemaPath,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '@/apps/auth/guards/jwt-auth.guard';
import {
  CheckPermissions,
  PermissionsGuard,
  Permissions,
} from '@/utils/casl/permissions.guard';
import { DocumentationEntity } from './entities/documentation.entity';
import { DataTableDto } from '@/utils/datatable/datatable.dto';
import { ChangeStatusDocumentationDto } from './dto/change-status-documentation.dto';

@Controller('documentation-management')
@ApiTags('Documentation Management')
@ApiBearerAuth('JWT')
export class DocumentationsController {
  constructor(private readonly documentationsService: DocumentationsService) {}

  @Get('documentations')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([
    Permissions.READ,
    'documentation-management:documentations',
  ])
  @ApiOkResponse({
    schema: {
      type: 'object',
      properties: {
        data: {
          $ref: getSchemaPath(DocumentationEntity),
        },
        total: {
          type: 'number',
        },
      },
    },
  })
  findAll(@Query() query: DataTableDto) {
    return this.documentationsService.findAll(query);
  }

  @Get('documentation/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([
    Permissions.READ,
    'documentation-management:documentations',
  ])
  @ApiOkResponse({ type: DocumentationEntity })
  findOne(@Param('id') id: string) {
    return this.documentationsService.findOne(id);
  }

  @Post('documentation')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([
    Permissions.CREATE,
    'documentation-management:documentations',
  ])
  @ApiCreatedResponse({ type: DocumentationEntity })
  create(@Body() createDocumentationDto: CreateDocumentationDto) {
    return this.documentationsService.create(createDocumentationDto);
  }

  @Patch('documentation/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([
    Permissions.UPDATE,
    'documentation-management:documentations',
  ])
  @ApiOkResponse({ type: DocumentationEntity })
  update(
    @Param('id') id: string,
    @Body() updateDocumentationDto: UpdateDocumentationDto,
  ) {
    return this.documentationsService.update(id, updateDocumentationDto);
  }

  @Delete('documentation/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([
    Permissions.DELETE,
    'documentation-management:documentations',
  ])
  @ApiOkResponse({ type: DocumentationEntity })
  remove(@Param('id') id: string) {
    return this.documentationsService.remove(id);
  }

  @Patch('documentation/change-status/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([
    Permissions.UPDATE,
    'documentation-management:documentations',
  ])
  @ApiCreatedResponse({ type: DocumentationEntity })
  changeStatus(
    @Param('id') id: string,
    @Body() changeStatusDocumentationDto: ChangeStatusDocumentationDto,
  ) {
    return this.documentationsService.changeStatus(
      id,
      changeStatusDocumentationDto,
    );
  }
}
