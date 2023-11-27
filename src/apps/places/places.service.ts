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
    private dataTable: DataTableService,
  ) {}

  async create(createPlaceDto: CreatePlaceDto) {
    createPlaceDto.isActive = true;
    return this.prisma.place.create({
      data: {
        ...createPlaceDto,
      },
    });
  }

  findAll(params?: DataTableDto) {
    this.dataTable.fromQuery(
      `
      SELECT p."id", p."name", p."capacity", p."address", p."type", p."facility", p."otherFacility", p."isActive", p."picture", p."availableTime", p."createdAt" FROM places p`,
      {
        orderableColumn: [
          'id',
          'name',
          'capacity',
          'address',
          'type',
          'facility',
          'otherFacility',
          'isActive',
          'picture',
          'createdAt',
        ],
        searchableColumn: ['name'],
        filterableColumn: ['isActive'],
      },
      {
        ...params,
      },
    );

    return this.dataTable.execute();
  }

  async list() {
    let places = await this.prisma.place.findMany();
    const courses = await this.prisma.course.findMany({
      select: {
        id: true,
        placeId: true,
        schedule: true,
      },
      where: {
        courseStatusId: 'verified_by_head',
      },
    });

    // Iterate through places data
    for (const place of places) {
      // Iterate through courses data for the corresponding placeId
      const matchingCourses = courses.filter(
        (course) => course.placeId === place.id,
      );
      for (const matchCourse of matchingCourses) {
        if (matchCourse) {
          // Convert schedule dates to Asia/Jakarta time zone
          const jakartaSchedule = matchCourse.schedule.map((date) =>
            this.convertToJakartaTimeZone(date),
          );

          // Filter out the matched dates from availableTime
          place.availableTime = place.availableTime.filter(
            (availableDate) =>
              !jakartaSchedule.some((scheduleDate) =>
                this.compareDatesWithoutTime(
                  scheduleDate,
                  this.convertToJakartaTimeZone(availableDate),
                ),
              ),
          );
        }
      }
    }

    return places;
  }

  async findOne(id: string) {
    const place = await this.prisma.place.findUnique({ where: { id } });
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
        ...updatePlaceDto,
      },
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

  // Function to compare dates without considering time
  compareDatesWithoutTime(date1, date2) {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    return (
      d1.getFullYear() === d2.getFullYear() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getDate() === d2.getDate()
    );
  }

  // Function to convert date to Asia/Jakarta time zone
  convertToJakartaTimeZone(dateString) {
    const options = { timeZone: 'Asia/Jakarta' };
    return new Date(dateString).toLocaleString('en-US', options);
  }
}
