import { BadRequestException, Injectable } from '@nestjs/common';
import { CreatePlaceDto } from './dto/create-place.dto';
import { UpdatePlaceDto } from './dto/update-place.dto';
import { PrismaService } from '@/utils/prisma/prisma.service';
import { DataTableService } from '@/utils/datatable/datatable.service';
import { DataTableDto } from '@/utils/datatable/datatable.dto';

@Injectable()
export class PlacesService {
  constructor(
    private prisma: PrismaService,
    private dataTable: DataTableService
  ) {}

  async create(createPlaceDto: CreatePlaceDto) {
    createPlaceDto.isActive = true;
    return this.prisma.place.create({
      data: {
        ...createPlaceDto
      }
    });
  }

  findAll(params?: DataTableDto) {
    this.dataTable.fromQuery(
      `
      SELECT p."id", p."name", p."capacity", p."address", p."type", p."facility", p."otherFacility", p."isActive", p."picture", p."availableTime", p."createdAt" FROM places p`,
      {
        orderableColumn: ['id', 'name', 'capacity', 'address', 'type', 'facility', 'otherFacility', 'isActive', 'picture', 'createdAt'],
        searchableColumn: ['id', 'name', 'capacity', 'address', 'type', 'facility', 'otherFacility', 'isActive', 'picture'],
        filterableColumn: ['isActive']
      },
      {
        ...params
      }
    );

    return this.dataTable.execute();
  }

  async list() {
    return this.prisma.place.findMany();
  }

  async findOne(id: string) {
    const place = await this.prisma.place.findUnique({ where: { id }});
    if (!place) {
      throw new BadRequestException('Place not found');
    }
    return place;
  }

  async update(id: string, updatePlaceDto: UpdatePlaceDto) {
    return this.prisma.place.update({
      where: {
        id,
      },
      data: {
        ...updatePlaceDto
      }
    });
  }

  async remove(id: string) {
    const place = await this.prisma.place.findUnique({ where: { id } });
    if (!place) {
      throw new BadRequestException('Place not found');
    }
    return this.prisma.place.delete({
      where: {
        id,
      },
    });
  }

  
}
