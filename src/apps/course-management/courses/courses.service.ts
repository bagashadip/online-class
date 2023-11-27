import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '@utils/prisma/prisma.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { DataTableDto } from '@/utils/datatable/datatable.dto';
import { DataTableService } from '@/utils/datatable/datatable.service';
import { ChangeStatusCourseDto } from './dto/change-status-course.dto';
import { join } from 'path';
import HTMLtoDOCX from 'html-to-docx';
import { promises as fs } from 'fs';
import { format } from 'date-fns';
import idLocale from 'date-fns/locale/id';
import { degrees, PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import fontkit from 'fontkit';
import { SmtpEmailService } from '@/utils/smtp/smtp-email.service';
import { Workbook, Worksheet } from 'exceljs';
import { ExportDto } from './dto/export.dto';

@Injectable()
export class CoursesService {
  constructor(
    private prisma: PrismaService,
    private dataTable: DataTableService,
    private smtpEmailService: SmtpEmailService,
  ) {}

  findAll(params?: DataTableDto) {
    this.dataTable.fromQuery(
      `
      SELECT c."id", c."name", c."courseStatusId", c."courseCategoryId", cc."name" as "courseCategory", c."teacherId", 
      u."name" as "teacherName", c."placeId", p."name" as "placeName", 
      cs."name" as "status", c."description", c."type", c."studentRequirement", c."schedule", c."stateMentLetterFile",
      d."id" as "documentId", d."mediaFile" as "documentMediaFile", d."material" as "documentMaterial", d."status" as "documentStatus",
      c."isActive", c."rating", c."capacity", c."syllabus_file", c."assignmentLetter", c."createdAt", c."updatedAt"
      FROM courses c
      JOIN course_categories cc on cc."id" = c."courseCategoryId"
      JOIN course_statuses cs on cs."id" = c."courseStatusId"
      JOIN places p on p."id" = c."placeId"
      JOIN teachers t on t."id" = c."teacherId"
      JOIN users u ON u."id" = t."userId"
      LEFT JOIN documentations d ON d."courseId" = c."id"`,
      {
        orderableColumn: [
          'id',
          'name',
          'address',
          'createdAt',
          'assignmentLetter',
        ],
        searchableColumn: ['name', 'teacherName', 'status'],
        filterableColumn: [
          'id',
          'name',
          'phone',
          'status',
          'teacherId',
          'courseStatusId',
          'courseCategoryId',
          'type',
          'schedule',
          'assignmentLetter',
        ],
      },
      {
        ...params,
      },
    );

    return this.dataTable.execute();
  }

  async findOne(id: string) {
    const course = await this.prisma.$queryRaw`
      SELECT c."id", c."name", c."courseStatusId", c."courseCategoryId", cc."name" as "courseCategory", c."teacherId", 
      u."name" as "teacherName", c."placeId", p."name" as "placeName",
      cs."name" as "status", c."description", c."type", c."studentRequirement", c."schedule", c."stateMentLetterFile",
      d."id" as "documentId", d."mediaFile" as "documentMediaFile", d."material" as "documentMaterial", d."status" as "documentStatus",
      c."isActive", c."rating", c."capacity", c."syllabus_file", c."assignmentLetter", c."createdAt", c."updatedAt"
      FROM courses c 
      JOIN course_statuses cs ON cs."id" = c."courseStatusId"
      JOIN course_categories cc ON cc."id" = c."courseCategoryId"
      JOIN teachers t ON t."id" = c."teacherId"
      JOIN users u ON u."id" = t."userId"
      JOIN places p ON p."id" = c."placeId"
      LEFT JOIN documentations d ON d."courseId" = c."id"
      WHERE c."id" = CAST(${id} AS UUID)
    `;

    if (!course) {
      throw new BadRequestException('Course not found');
    }
    return course[0];
  }

  async list() {
    return this.prisma.course.findMany({
      select: {
        id: true,
        name: true,
      },
    });
  }

  async create(createCourseDto: CreateCourseDto) {
    const teacher = await this.prisma.teacher.findFirst({
      where: { id: createCourseDto.teacherId },
    });

    if (!teacher) {
      throw new BadRequestException('Teacher not found');
    }

    const category = await this.prisma.courseCategory.findFirst({
      where: { id: createCourseDto.courseCategoryId },
    });

    if (!category) {
      throw new BadRequestException('Category not found');
    }

    const place = await this.prisma.place.findFirst({
      where: { id: createCourseDto.placeId },
    });

    if (!place) {
      throw new BadRequestException('Place not found');
    }

    createCourseDto.isActive = false;
    createCourseDto.courseStatusId = 'pending';
    return this.prisma.course.create({
      data: {
        ...createCourseDto,
      },
    });
  }

  async update(id: string, updateCourseDto: UpdateCourseDto) {
    const courseIsExists = await this.prisma.course.findFirst({
      where: { id: id },
    });

    if (!courseIsExists) {
      throw new BadRequestException('Course not found');
    }

    const courseUpdate = await this.prisma.course.update({
      where: {
        id,
      },
      data: {
        ...updateCourseDto,
      },
    });

    if (courseUpdate) {
      if (updateCourseDto.assignmentLetter) {
        const teacher = await this.prisma.teacher.findFirst({
          where: {
            id: courseUpdate.teacherId,
          },
          include: {
            user: true,
          },
        });

        const email = teacher.user.email;
        const subject = 'Pengajuan Sesi Kelas Disetujui';
        const templateName = 'teacher-class-approved';
        const params = {
          teacher_name: teacher.user.name,
          class_name: courseUpdate.name,
          link_login: `${process.env.CMS_URL}/pengajar/login`,
        };
        const sendActivationEmail = await this.smtpEmailService.sendEmail(
          email,
          subject,
          params,
          templateName,
        );
      }
    }
  }

  async remove(id: string) {
    const course = await this.prisma.course.findUnique({ where: { id } });
    if (!course) {
      throw new BadRequestException('Course not found');
    }
    return this.prisma.course.delete({
      where: {
        id,
      },
    });
  }

  async changeStatus(id: string, changeStatusCourseDto: ChangeStatusCourseDto) {
    const status = await this.prisma.courseStatus.findUnique({
      where: { id: changeStatusCourseDto.status },
    });

    if (!status) {
      throw new BadRequestException('Status not found');
    }

    const courseUpdate = await this.prisma.course.update({
      where: {
        id,
      },
      data: {
        courseStatusId: changeStatusCourseDto.status,
      },
    });

    const teacher = await this.prisma.teacher.findFirst({
      where: {
        id: courseUpdate.teacherId,
      },
      include: {
        user: true,
      },
    });

    /* Send verification email */
    // if (changeStatusCourseDto.status === 'verified_by_head') {
    // const email = teacher.user.email;
    // const subject = 'Pengajuan Sesi Kelas Disetujui';
    // const templateName = 'teacher-class-approved';
    // const params = {
    //   teacher_name: teacher.user.name,
    //   class_name: courseUpdate.name,
    //   link_login: `${process.env.CMS_URL}/pengajar/login`,
    // };
    // const sendActivationEmail = await this.smtpEmailService.sendEmail(
    //   email,
    //   subject,
    //   params,
    //   templateName,
    // );
    // }
    /* End Send verification email */

    if (changeStatusCourseDto.status === 'reject') {
      /* Send verification email */
      const email = teacher.user.email;
      const subject = 'Pengajuan Sesi Kelas Ditolak';
      const templateName = 'teacher-class-rejected';
      const params = {
        teacher_name: teacher.user.name,
        class_name: courseUpdate.name,
        link_login: `${process.env.PORTAL_URL}/pengajar/login`,
      };
      const sendActivationEmail = await this.smtpEmailService.sendEmail(
        email,
        subject,
        params,
        templateName,
      );
      /* End Send verification email */
    }

    if (courseUpdate) {
      return {
        status: 1,
        message:
          'Status status has been updated to ' + changeStatusCourseDto.status,
      };
    }
  }

  async generateSuratTugas(id: string): Promise<Buffer> {
    try {
      const course = await this.prisma.course.findUnique({
        where: { id },
        include: {
          place: {
            select: {
              id: true,
              name: true,
            },
          },
          teacher: {
            select: {
              id: true,
              identityNumber: true,
            },
          },
        },
      });

      if (!course) {
        throw new BadRequestException('Course not found');
      }

      if (course.courseStatusId !== 'verified_by_head') {
        throw new BadRequestException(
          'Course should be verified by Head for generating Surat Tugas.',
        );
      }

      const templatePath = join(
        __dirname,
        '../../../../',
        '../assets/templates/surat-tugas.html',
      );
      let template = await fs.readFile(templatePath, 'utf8');
      if (!template) {
        throw new BadRequestException('Empty HTML template content');
      }

      let courseDate = null;
      if (course.schedule[0]) {
        const startDate = format(new Date(course.schedule[0]), 'dd MMMM yyyy', {
          locale: idLocale,
        });
        courseDate = startDate.toString();
      }

      if (course.schedule[1]) {
        const endDate = format(new Date(course.schedule[1]), 'dd MMMM yyyy', {
          locale: idLocale,
        });
        courseDate = courseDate + ' s/d ' + endDate.toString();
      }

      const releaseDate = format(new Date(), 'dd MMMM yyyy', {
        locale: idLocale,
      });
      let nikOrNibVal = null;
      let teacherOrCompany = null;

      template = template.replace(
        /{title}/g,
        '<b>' + course.name.toUpperCase() + '</b>',
      );
      template = template.replace('{course_date}', courseDate);
      template = template.replace('{release_date}', releaseDate);
      if (course.place) {
        template = template.replace('{place}', course.place.name);
      }

      const isOrganization = await this.prisma.teacherOrganization.findFirst({
        where: {
          teacherId: course.teacherId,
        },
      });

      if (!isOrganization) {
        nikOrNibVal = course.teacher.identityNumber;
        const teacher = await this.prisma.teacher.findUnique({
          where: {
            id: course.teacherId,
          },
          include: {
            user: {
              select: {
                name: true,
              },
            },
          },
        });

        if (!teacher) {
          teacherOrCompany = 'NOT FOUND';
        } else {
          teacherOrCompany = teacher.user.name;
        }
      } else {
        nikOrNibVal = isOrganization.nib;
        teacherOrCompany = isOrganization.companyName;
      }
      template = template.replace('{nik_or_nib_val}', nikOrNibVal);
      template = template.replace(
        '{nik_or_nib}',
        isOrganization ? 'NIB' : 'NIK',
      );
      template = template.replace('{individu_or_company}', teacherOrCompany);

      const { buffer } = await HTMLtoDOCX(template);
      return Buffer.from(buffer);
    } catch (error) {
      throw new BadRequestException(`${error.message}`);
    }
  }

  async generateCertificate(userId: string, courseId: string) {
    const user = await this.prisma.$queryRaw`
      SELECT u."id", t."id" as "teacherId", u."name", tor."companyName", t."registerType"
      FROM users u
      JOIN teachers t ON t."userId" = u."id"
      LEFT JOIN teacher_organizations tor ON tor."teacherId" = t."id"
      WHERE u."id" = CAST(${userId} AS UUID)
    `;

    if (!user) {
      throw new BadRequestException('Teacher not found');
    }

    const teacherId = user[0].teacherId;
    const registerType = user[0].registerType;
    const course = await this.prisma.course.findFirst({
      where: { id: courseId, teacherId: teacherId },
    });

    if (!course) {
      throw new BadRequestException('Course not found');
    }

    if (course.courseStatusId !== 'verified_by_head') {
      throw new BadRequestException(
        'Course status must be verified by the head',
      );
    }

    const schedule = course.schedule;
    const dateObjects = schedule.map((date) => new Date(date));

    // Find the maximum date
    const courseDate = new Date(Math.max.apply(null, dateObjects));
    if (new Date() < courseDate) {
      throw new BadRequestException('The certificate cannot be downloaded yet');
    }

    // Create a new pdf document
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([600, 400]);
    const { width, height } = page.getSize();
    pdfDoc.registerFontkit(fontkit);

    // Load a custom font (you can also use standard fonts)
    const cookieRegularPath = join(
      __dirname,
      '../../../../',
      '../assets/certificate/fonts/Cookie-Regular.ttf',
    );
    const cookieRegularBytes = await fs.readFile(cookieRegularPath);
    const cookieRegularFont = await pdfDoc.embedFont(cookieRegularBytes);

    const circularStdBookPath = join(
      __dirname,
      '../../../../',
      '../assets/certificate/fonts/CircularStd-Book.otf',
    );
    const circularStdBookBytes = await fs.readFile(circularStdBookPath);
    const circularStdBookFont = await pdfDoc.embedFont(circularStdBookBytes);

    const circularStdBoldPath = join(
      __dirname,
      '../../../../',
      '../assets/certificate/fonts/CircularStd-Bold.otf',
    );
    const circularStdBoldBytes = await fs.readFile(circularStdBoldPath);
    const circularStdBoldFont = await pdfDoc.embedFont(circularStdBoldBytes);

    const circularStdBlackPath = join(
      __dirname,
      '../../../../',
      '../assets/certificate/fonts/CircularStd-Black.otf',
    );
    const circularStdBlackBytes = await fs.readFile(circularStdBlackPath);
    const circularStdBlackFont = await pdfDoc.embedFont(circularStdBlackBytes);

    // Load an image to use as the background
    const backgroundPath = join(
      __dirname,
      '../../../../',
      '../assets/certificate/background.png',
    );
    const backgroundImageBytes = await fs.readFile(backgroundPath);

    const dkiPath = join(
      __dirname,
      '../../../../',
      '../assets/certificate/dki-logo.png',
    );
    const dkiImageBytes = await fs.readFile(dkiPath);

    const jscPath = join(
      __dirname,
      '../../../../',
      '../assets/certificate/jsc-logo.png',
    );
    const jscImageBytes = await fs.readFile(jscPath);

    const barcodePath = join(
      __dirname,
      '../../../../',
      '../assets/certificate/barcode.png',
    );
    const barcodeImageBytes = await fs.readFile(barcodePath);

    const bottomLeftPath = join(
      __dirname,
      '../../../../',
      '../assets/certificate/bottom-left.png',
    );
    const bottomLeftImageBytes = await fs.readFile(bottomLeftPath);

    const bottomRightPath = join(
      __dirname,
      '../../../../',
      '../assets/certificate/bottom-right.png',
    );
    const bottomRightImageBytes = await fs.readFile(bottomRightPath);

    const backgroundImage = await pdfDoc.embedPng(backgroundImageBytes);
    const dkiImage = await pdfDoc.embedPng(dkiImageBytes);
    const jscImage = await pdfDoc.embedPng(jscImageBytes);
    const barcodeImage = await pdfDoc.embedPng(barcodeImageBytes);
    const bottomLeftImage = await pdfDoc.embedPng(bottomLeftImageBytes);
    const bottomRightImage = await pdfDoc.embedPng(bottomRightImageBytes);

    // Add the background image to the page
    page.drawImage(backgroundImage, {
      x: 0,
      y: 0,
      width,
      height,
    });

    // Add the DKI Logo image to the page
    page.drawImage(dkiImage, {
      x: 20,
      y: height - 10 - 45,
      width: 35,
      height: 40,
    });

    // Add jsc logo on top right
    page.drawImage(jscImage, {
      x: width - 15 - 60,
      y: height - 15 - 50,
      width: 67,
      height: 60,
    });

    // Add logo on bottom left
    page.drawImage(bottomLeftImage, {
      x: 0,
      y: 0,
      width: 120,
      height: 120,
    });

    // Add logo on bottom right
    page.drawImage(bottomRightImage, {
      x: width - 0 - 120,
      y: 0,
      width: 120,
      height: 120,
    });

    // Add Sertifikat text
    page.drawText('Sertifikat', {
      x: (width - cookieRegularFont.widthOfTextAtSize('Sertifikat', 32)) / 2,
      y: height - 45 - 32,
      size: 32,
      font: cookieRegularFont,
      color: rgb(7 / 255, 39 / 255, 97 / 255),
      rotate: degrees(0),
    });

    // Add Diberikan Kepada text
    page.drawText('Diberikan Kepada:', {
      x:
        (width -
          circularStdBookFont.widthOfTextAtSize('Diberikan Kepada:', 11)) /
        2,
      y: height - 100 - 11,
      size: 11,
      font: circularStdBookFont,
      color: rgb(10 / 255, 35 / 255, 109 / 255),
      rotate: degrees(0),
    });

    // Add Name text
    const certName =
      registerType === 'individu' ? user[0].name : user[0].companyName;
    page.drawText(certName, {
      x: (width - cookieRegularFont.widthOfTextAtSize(certName, 37)) / 2,
      y: height - 110 - 37,
      size: 37,
      font: cookieRegularFont,
      color: rgb(3 / 255, 85 / 255, 187 / 255),
      rotate: degrees(0),
    });

    // Draw a horizontal line at the top-center with custom color and size
    const lineWidth = 1.5;
    const lineColor = rgb(3 / 255, 41 / 255, 101 / 255);
    const lineY = height - 140 - 20;

    page.drawLine({
      start: { x: 130, y: lineY },
      end: { x: width - 130, y: lineY },
      thickness: lineWidth,
      color: lineColor,
    });

    // Add detail text
    page.drawText('atas partisipasinya sebagai ', {
      x:
        (width -
          circularStdBookFont.widthOfTextAtSize(
            'atas partisipasinya sebagai Pemateri',
            14,
          )) /
        2,
      y: height - 180 - 14,
      size: 14,
      font: circularStdBookFont,
      color: rgb(10 / 255, 35 / 255, 109 / 255),
      rotate: degrees(0),
    });

    // Draw the "Pemateri" part with the custom font
    const textX =
      (width -
        circularStdBookFont.widthOfTextAtSize(
          'atas partisipasinya sebagai Pemateri',
          14,
        )) /
      2;
    page.drawText('Pemateri', {
      x:
        textX +
        circularStdBookFont.widthOfTextAtSize(
          'atas partisipasinya sebagai ',
          14,
        ),
      y: height - 180 - 14,
      size: 14,
      font: circularStdBlackFont,
      color: rgb(73 / 255, 183 / 255, 255 / 255),
      rotate: degrees(0),
    });

    // Add detail text
    page.drawText('untuk program ', {
      x:
        (width -
          circularStdBookFont.widthOfTextAtSize(
            'untuk program Kelas Bersama Jakarta Smart City',
            14,
          )) /
        2,
      y: height - 200 - 14,
      size: 14,
      font: circularStdBookFont,
      color: rgb(10 / 255, 35 / 255, 109 / 255),
      rotate: degrees(0),
    });

    // custom font for Kelas Bersama Jakarta Smart City
    const textXkBJsc =
      (width -
        circularStdBookFont.widthOfTextAtSize(
          'untuk program Kelas Bersama Jakarta Smart City',
          14,
        )) /
      2;
    page.drawText('Kelas Bersama Jakarta Smart City', {
      x:
        textXkBJsc +
        circularStdBookFont.widthOfTextAtSize('untuk program ', 14),
      y: height - 200 - 14,
      size: 14,
      font: circularStdBlackFont,
      color: rgb(3 / 255, 85 / 255, 187 / 255),
      rotate: degrees(0),
    });

    // Add detail text
    const certClassName = course.name;
    page.drawText('di sesi kelas ', {
      x:
        (width -
          circularStdBookFont.widthOfTextAtSize(
            `${'di sesi kelas'} ${certClassName}`,
            14,
          )) /
        2,
      y: height - 220 - 14,
      size: 14,
      font: circularStdBookFont,
      color: rgb(10 / 255, 35 / 255, 109 / 255),
      rotate: degrees(0),
    });

    // custom font for nama kelas
    const textNamaKelas =
      (width -
        circularStdBookFont.widthOfTextAtSize(
          `${'di sesi kelas'} ${certClassName}`,
          14,
        )) /
      2;
    page.drawText(certClassName, {
      x:
        textNamaKelas +
        circularStdBookFont.widthOfTextAtSize('di sesi kelas ', 14),
      y: height - 220 - 14,
      size: 14,
      font: circularStdBlackFont,
      color: rgb(10 / 255, 35 / 255, 109 / 255),
      rotate: degrees(0),
    });

    // Add detail text
    const releaseDate = format(new Date(courseDate), 'dd MMMM yyyy', {
      locale: idLocale,
    });
    page.drawText('Jakarta, ' + releaseDate, {
      x:
        (width -
          circularStdBoldFont.widthOfTextAtSize(
            'Jakarta, ' + releaseDate,
            11,
          )) /
        2,
      y: height - 265 - 11,
      size: 11,
      font: circularStdBoldFont,
      color: rgb(10 / 255, 35 / 255, 109 / 255),
      rotate: degrees(0),
    });

    page.drawText('Kepala BLUD Jakarta Smart City', {
      x:
        (width -
          circularStdBoldFont.widthOfTextAtSize(
            'Kepala BLUD Jakarta Smart City',
            11,
          )) /
        2,
      y: height - 280 - 11,
      size: 11,
      font: circularStdBoldFont,
      color: rgb(10 / 255, 35 / 255, 109 / 255),
      rotate: degrees(0),
    });

    // Add barcode on top right
    page.drawImage(barcodeImage, {
      x: (width - 55) / 2,
      y: height - 300 - 55,
      width: 55,
      height: 55,
    });

    // Yudhis
    page.drawText('Yudhistira Nugraha, DPhil', {
      x:
        (width -
          circularStdBoldFont.widthOfTextAtSize(
            'Yudhistira Nugraha, DPhil',
            11,
          )) /
        2,
      y: height - 360 - 11,
      size: 11,
      font: circularStdBoldFont,
      color: rgb(10 / 255, 35 / 255, 109 / 255),
      rotate: degrees(0),
    });

    const pdfBytes = await pdfDoc.save();
    return pdfBytes;
  }

  async export(params?: ExportDto, headers?: string[], sheetName?: string) {
    const count = await this.prisma.course.count();
    params['perPage'] = count;
    this.dataTable.fromQuery(
      `
      SELECT c."createdAt", c."name", u."name" as "teacherName", cs."name" as "status"
      FROM courses c
      JOIN course_categories cc on cc."id" = c."courseCategoryId"
      JOIN course_statuses cs on cs."id" = c."courseStatusId"
      JOIN places p on p."id" = c."placeId"
      JOIN teachers t on t."id" = c."teacherId"
      JOIN users u ON u."id" = t."userId"
      LEFT JOIN documentations d ON d."courseId" = c."id"`,
      {
        orderableColumn: ['id', 'name', 'address', 'createdAt'],
        searchableColumn: ['name', 'teacherName', 'status'],
        filterableColumn: [
          'id',
          'name',
          'phone',
          'status',
          'teacherId',
          'courseStatusId',
          'courseCategoryId',
          'type',
          'schedule',
        ],
      },
      {
        ...params,
      },
    );

    const result = await this.dataTable.execute();
    const data = result.data;
    const workbook = new Workbook();
    const worksheet: Worksheet = workbook.addWorksheet(sheetName);

    // Add headers
    const headerRow = worksheet.addRow(headers);
    headerRow.font = { bold: true };
    headerRow.alignment = { horizontal: 'center' };

    // Add data
    data.forEach((row) => {
      const rowData = Object.values(row);
      worksheet.addRow(rowData);
    });

    // Create a buffer with the Excel file
    const buffer = await workbook.xlsx.writeBuffer();

    return buffer as any;
  }
}
