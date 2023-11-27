import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { RecaptchaMiddleware } from './middlewares/recaptcha.middleware';
import { RecaptchaV3Service } from './utils/racaptcha-v3/recaptcha-v3.service';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from '@utils/prisma/prisma.module';
import { OfficesModule } from '@/apps/user-management/offices/offices.module';
import { RolesModule } from '@apps/user-management/roles/roles.module';
import { UsersModule } from '@apps/user-management/users/users.module';
import { AuthModule } from '@apps/auth/auth.module';
import { CaslModule } from '@utils/casl/casl.module';
import { MeModule } from '@apps/me/me.module';
import { DataTableModule } from './utils/datatable/datatable.module';
import { PlacesModule } from './apps/places/places.module';
import { TeachersModule } from './apps/teacher-management/teachers/teachers.module';
import { TeacherInstitutionsModule } from './apps/teacher-management/teacher-institutions/teacher-institutions.module';
import { TeacherCertificatesModule } from './apps/teacher-management/teacher-certificates/teacher-certificates.module';
import { TeacherOrganizationsModule } from './apps/teacher-management/teacher-organizations/teacher-organizations.module';
import { StudentsModule } from './apps/students/students.module';
import { CoursesModule } from './apps/course-management/courses/courses.module';
import { CourseCategoriesModule } from './apps/course-management/course-categories/course-categories.module';
import { CourseStatusesModule } from './apps/course-management/course-statuses/course-statuses.module';
import { PublicApiModule } from './apps/public-api/public-api.module';
import { DocumentationsModule } from './apps/documentations/documentations.module';
import { TeacherCoursesModule } from './apps/courses/teacher-courses.module';
import { CourseStudentsModule } from './apps/course-students/course-students.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { DocumentationManagementModule } from './apps/documentation-management/documentations/documentation-management.module';
import { join } from 'path';
import { S3Module } from './apps/s3/s3.module';
import { EmailNotifModule } from './apps/email-notif/email-notif.module';

@Module({
  imports: [
    DataTableModule.forRoot({
      driver: 'postgresql',
      debugMode: process.env.NODE_ENV === 'development',
      maxLimitPerPage: 1000,
    }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', '../assets'),
      serveRoot: '/api/assets/',
    }),
    PrismaModule,
    OfficesModule,
    RolesModule,
    UsersModule,
    AuthModule,
    CaslModule,
    MeModule,
    PlacesModule,
    TeachersModule,
    TeacherInstitutionsModule,
    TeacherCertificatesModule,
    TeacherOrganizationsModule,
    StudentsModule,
    CoursesModule,
    CourseCategoriesModule,
    CourseStatusesModule,
    PublicApiModule,
    DocumentationsModule,
    TeacherCoursesModule,
    CourseStudentsModule,
    DocumentationManagementModule,
    S3Module,
    EmailNotifModule,
  ],
  controllers: [AppController],
  providers: [AppService, RecaptchaV3Service],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // Apply the RecaptchaMiddleware to the specific endpoint(s)
    consumer.apply(RecaptchaMiddleware).forRoutes('auth/login');
    consumer.apply(RecaptchaMiddleware).forRoutes('auth/register-student');
    consumer.apply(RecaptchaMiddleware).forRoutes('auth/register-teacher');
  }
}
