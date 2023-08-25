import { BadRequestException, Injectable } from '@nestjs/common';
import { AuthLoginDto } from './dto/auth-login.dto';
import { UsersService } from '@apps/user-management/users/users.service';
import { TeachersService } from '../teacher-management/teachers/teachers.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AuthRegisterTeacherDto } from './dto/auth-register-teacher.dto';
import { PrismaService } from '@utils/prisma/prisma.service';
import { Prisma } from '@prisma/client';
import { AuthRegisterStudentDto } from './dto/auth-register-student.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private prisma: PrismaService,
  ) {}

  async validateUser(usernameOrEmail: string, pass: string): Promise<any> {
    const user = await this.usersService.findByUsernameOrEmail(usernameOrEmail);
    if (user && (await bcrypt.compare(pass, user.password))) {
      const { password, ...result } = user;
      return result;
    } else {
      throw new BadRequestException('Invalid username or password');
    }
    return null;
  }

  async registerTeacher(authRegisterTeacherDto: AuthRegisterTeacherDto) {
    try {

      const registerType = authRegisterTeacherDto.register_type;
      delete authRegisterTeacherDto.register_type;

      // return authRegisterTeacherDto;
      const usernameIsExists = await this.usersService.findByUsernameOrEmail(
        authRegisterTeacherDto.username
      );

      if (usernameIsExists) {
        return new BadRequestException('Username already exist');
      }

      const emailIsExists = await this.usersService.findByUsernameOrEmail(
        authRegisterTeacherDto.email
      );

      if (emailIsExists) {
        return new BadRequestException('Email already exist');
      }

      // Has password
      authRegisterTeacherDto.password = await bcrypt.hash(authRegisterTeacherDto.password, 10);

      // check role exists
      if (authRegisterTeacherDto.roleId) {
        const role = await this.prisma.role.findFirst({
          where: { id: authRegisterTeacherDto.roleId }
        })

        if (!role) {
          throw new BadRequestException('Role not found');
        }
      }

      // check office exists
      if (authRegisterTeacherDto.officeId) {
        const office = await this.prisma.office.findUnique({
          where: { id: authRegisterTeacherDto.officeId }
        });

        if (!office) {
          throw new BadRequestException('Office not found');
        }
      }

      if (registerType === 'organisasi') {
        if (!authRegisterTeacherDto.organization) {
          throw new BadRequestException('Organization data is required');
        }
      }

      const { 
        teacher, 
        organization, 
        institution, 
        certificate, 
        ...userData 
      } = authRegisterTeacherDto; 

      const user = await this.prisma.user.create({
        data: {
          ...userData
        }
      });

      teacher.userId = user.id;
      const createTeacher = await this.prisma.teacher.create({
        data: teacher
      });

      if (registerType === 'organisasi') {
        organization.teacherId = createTeacher.id;
        const teacherOrganization = await this.prisma.teacherOrganization.create({
          data: organization
        });

        return {
          status: true,
          message: 'Teacher with type organization has been created'
        }
      }

      if (registerType === 'individu') {
        if (institution) {
          institution.teacherId = createTeacher.id;
          const teacherInstitution = await this.prisma.teacherInstitution.create({
            data: institution
          });
        }

        if (certificate) {
          certificate.teacherId = createTeacher.id;
          const teacherCertificate = await this.prisma.teacherCertificate.create({
            data: certificate
          });
        }

        return {
          status: true,
          message: 'Teacher with type individu has been created'
        }
        
      }

    } catch (err) {
        return new BadRequestException(err);
    }
  }

  async registerStudent(authRegisterStudentDto: AuthRegisterStudentDto) {
    const usernameIsExists = await this.usersService.findByUsernameOrEmail(
      authRegisterStudentDto.username
    );

    if (usernameIsExists) {
      return new BadRequestException('Username already exist');
    }

    const emailIsExists = await this.usersService.findByUsernameOrEmail(
      authRegisterStudentDto.email
    );

    if (emailIsExists) {
      return new BadRequestException('Email already exist');
    }

    // Has password
    authRegisterStudentDto.password = await bcrypt.hash(authRegisterStudentDto.password, 10);

    // check role exists
    if (authRegisterStudentDto.roleId) {
      const role = await this.prisma.role.findFirst({
        where: { id: authRegisterStudentDto.roleId }
      })

      if (!role) {
        throw new BadRequestException('Role not found');
      }
    }

    // check office exists
    if (authRegisterStudentDto.officeId) {
      const office = await this.prisma.office.findUnique({
        where: { id: authRegisterStudentDto.officeId }
      });

      if (!office) {
        throw new BadRequestException('Office not found');
      }
    }

    const { student, ...userData } = authRegisterStudentDto;

    const user = await this.prisma.user.create({
      data: {
        ...userData
      }
    });

    student.userId = user.id;
    const createStudent = await this.prisma.student.create({
      data: student
    });

    return {
      status: true,
      message: 'Student has been created'
    }
  }

  async login(authLoginDto: AuthLoginDto) {
    try {
      const user = await this.usersService.findByUsernameOrEmail(
        authLoginDto.username,
      );

      if (!user) {
        return new BadRequestException('Invalid username or password');
      }

      if (!user.isActive) {
        return new BadRequestException('User is not active');
      }

      if (!user.roleId) {
        return new BadRequestException('User has no role');
      }

      const payload = {
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
        roleId: user.roleId,
        officeId: user.officeId,
      };
      return {
        token: this.jwtService.sign(payload),
        refreshToken: this.jwtService.sign(payload, {
          expiresIn: process.env.JWT_REFRESH_EXPIRES,
        }),
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          name: user.name,
          role: {
            ...user.role,
          },
          office: {
            ...user.office,
          },
        },
      };
    } catch (err) {
      return new BadRequestException('Invalid username or password');
    }
  }

  async refresh(refreshToken: string) {
    try {
      const verify = this.jwtService.verify(refreshToken);

      if (verify) {
        const user = await this.usersService.findActiveUsers(verify.id);
        const payload = {
          id: user.id,
          username: user.username,
          email: user.email,
          name: user.name,
          roleId: user.role.id,
          officeId: user.office.id,
        };

        return {
          token: this.jwtService.sign(payload),
          refreshToken: this.jwtService.sign(payload, {
            expiresIn: process.env.JWT_REFRESH_EXPIRES,
          }),
          user,
        };
      }
    } catch (e) {
      throw new BadRequestException('Invalid token');
    }
  }

  async profile(id: string) {
    return await this.usersService.findOne(id);
  }
}
