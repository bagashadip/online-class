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
import * as jwt from 'jsonwebtoken';
import { SmtpEmailService } from '@/utils/smtp/smtp-email.service';
import { AuthRequestResetPasswordDto } from './dto/auth-request-reset-password.dto';
import { AuthResetPasswordDto } from './dto/auth-reset-password.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private prisma: PrismaService,
    private smtpEmailService: SmtpEmailService,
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
    const registerType = authRegisterTeacherDto.register_type;
    delete authRegisterTeacherDto.register_type;

    // return authRegisterTeacherDto;
    const usernameIsExists = await this.usersService.findByUsernameOrEmail(
      authRegisterTeacherDto.username,
    );

    if (usernameIsExists && usernameIsExists.isActive) {
      throw new BadRequestException('Username already exist', '400');
    }

    const emailIsExists = await this.usersService.findByUsernameOrEmail(
      authRegisterTeacherDto.email,
    );

    if (emailIsExists && emailIsExists.isActive) {
      throw new BadRequestException('Email already exist');
    }

    if (emailIsExists) {
      const isTeacherExist = await this.prisma.teacher.findFirst({
        where: {
          userId: emailIsExists.id,
        },
      });

      if (isTeacherExist && isTeacherExist.status !== 'reject') {
        throw new BadRequestException('Teacher already exist.');
      }
    }

    // Has password
    authRegisterTeacherDto.password = await bcrypt.hash(
      authRegisterTeacherDto.password,
      10,
    );

    // check role exists
    if (authRegisterTeacherDto.roleId) {
      const role = await this.prisma.role.findFirst({
        where: { id: authRegisterTeacherDto.roleId },
      });

      if (!role) {
        throw new BadRequestException('Role not found');
      }
    }

    if (registerType === 'organisasi') {
      if (!authRegisterTeacherDto.organization) {
        throw new BadRequestException('Organization data is required');
      }
    }

    const { teacher, organization, institution, certificate, ...userData } =
      authRegisterTeacherDto;

    userData.isActive = false;
    delete userData['recaptchaToken'];
    let user = null;
    if (emailIsExists && emailIsExists.isActive === false) {
      user = await this.prisma.user.update({
        where: {
          email: userData.email,
        },
        data: {
          ...userData,
        },
      });

      const existTeacher = await this.prisma.teacher.findFirst({
        where: {
          userId: user.id,
        },
        include: {
          teacherCertificate: true,
          teacherInstitution: true,
          teacherOrganization: true,
        },
      });

      if (existTeacher.teacherCertificate) {
        const deleteCertificate = await this.prisma.teacherCertificate.delete({
          where: {
            id: existTeacher.teacherCertificate.id,
          },
        });
      }

      if (existTeacher.teacherInstitution) {
        const deleteInstitution = await this.prisma.teacherInstitution.delete({
          where: {
            id: existTeacher.teacherInstitution.id,
          },
        });
      }

      if (existTeacher.teacherOrganization) {
        const deleteOrganization = await this.prisma.teacherOrganization.delete(
          {
            where: {
              id: existTeacher.teacherOrganization.id,
            },
          },
        );
      }
    } else {
      user = await this.prisma.user.create({
        data: {
          ...userData,
        },
      });
    }

    teacher.userId = user.id;
    teacher.status = 'pending';
    teacher.registerType = registerType;
    let createTeacher = null;
    if (emailIsExists && emailIsExists.isActive === false) {
      createTeacher = await this.prisma.teacher.update({
        where: {
          userId: user.id,
        },
        data: {
          ...teacher,
        },
      });
    } else {
      createTeacher = await this.prisma.teacher.create({
        data: teacher,
      });
    }

    if (registerType === 'organisasi') {
      organization.teacherId = createTeacher.id;
      const teacherOrganization = await this.prisma.teacherOrganization.create({
        data: organization,
      });

      /* Send verification email */
      const email = user.email;
      const subject = 'Berhasil Mendaftar Menjadi Pengajar!';
      const templateName = 'teacher-register-activation';
      const params = {
        teacher_name: user.name,
      };
      const sendActivationEmail = await this.smtpEmailService.sendEmail(
        email,
        subject,
        params,
        templateName,
      );
      /* End Send verification email */

      return {
        status: true,
        message: 'Teacher with type organization has been created',
      };
    }

    if (registerType === 'individu') {
      if (institution) {
        institution.teacherId = createTeacher.id;
        const teacherInstitution = await this.prisma.teacherInstitution.create({
          data: institution,
        });
      }

      if (certificate) {
        certificate.teacherId = createTeacher.id;
        const teacherCertificate = await this.prisma.teacherCertificate.create({
          data: certificate,
        });
      }

      /* Send verification email */
      const email = user.email;
      const subject = 'Berhasil Mendaftar Menjadi Pengajar!';
      const templateName = 'teacher-register-activation';
      const params = {
        teacher_name: user.name,
      };
      const sendActivationEmail = await this.smtpEmailService.sendEmail(
        email,
        subject,
        params,
        templateName,
      );
      /* End Send verification email */

      return {
        status: true,
        message: 'Teacher with type individu has been created',
      };
    }
  }

  async registerStudent(
    authRegisterStudentDto: AuthRegisterStudentDto,
    urlHost: string,
  ) {
    const usernameIsExists = await this.usersService.findByUsernameOrEmail(
      authRegisterStudentDto.username,
    );

    if (usernameIsExists) {
      throw new BadRequestException('Username already exist');
    }

    const emailIsExists = await this.usersService.findByUsernameOrEmail(
      authRegisterStudentDto.email,
    );

    if (emailIsExists) {
      throw new BadRequestException('Email already exist');
    }

    // Has password
    authRegisterStudentDto.password = await bcrypt.hash(
      authRegisterStudentDto.password,
      10,
    );

    // check role exists
    if (authRegisterStudentDto.roleId) {
      const role = await this.prisma.role.findFirst({
        where: { id: authRegisterStudentDto.roleId },
      });

      if (!role) {
        throw new BadRequestException('Role not found');
      }
    }

    const { student, ...userData } = authRegisterStudentDto;

    userData.isActive = false;
    delete userData['recaptchaToken'];
    const user = await this.prisma.user.create({
      data: {
        ...userData,
      },
    });

    student.userId = user.id;
    const createStudent = await this.prisma.student.create({
      data: student,
    });

    if (createStudent) {
      const secretKey = process.env.JWT_EMAIL_TOKEN_SECRET;
      const token = jwt.sign(
        { userId: user.id, email: user.email },
        secretKey,
        { expiresIn: '5m' },
      );
      const url = `${process.env.PORTAL_URL}/activation-account?token=${token}`;

      const email = user.email;
      const subject = 'Aktivasi Akun Kelas Bersama by Jakarta Smart City';
      const templateName = 'student-register-activation';
      const params = {
        student_name: user.name,
        activation_link: url,
      };
      const sendActivationEmail = await this.smtpEmailService.sendEmail(
        email,
        subject,
        params,
        templateName,
      );
    }

    return {
      status: true,
      message: 'Student has been created',
    };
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
        profilePicture: user.profilePicture,
        roleId: user.roleId,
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
          profilePicture: user.profilePicture,
          role: {
            ...user.role,
          },
          teacher: {
            ...user.teacher,
          },
          student: {
            ...user.student,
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

  async resetPassword(authResetPasswordDto: AuthResetPasswordDto) {
    try {
      const secretKey = process.env.JWT_EMAIL_TOKEN_SECRET;
      const decodedToken = jwt.verify(authResetPasswordDto.token, secretKey);
      const userId = decodedToken['userId'];
      const password = await bcrypt.hash(authResetPasswordDto.password, 10);
      const user = await this.prisma.user.findFirst({
        where: {
          id: userId,
        },
      });

      if (!user) {
        throw new BadRequestException('User not found.');
      }

      const updatePassword = await this.prisma.user.update({
        where: {
          id: userId,
        },
        data: {
          password: password,
        },
      });

      if (updatePassword) {
        return {
          status: 1,
          message: 'Your password has been changed.',
        };
      }
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw new BadRequestException('Your verification link has expired.');
      } else {
        throw new BadRequestException('Token is invalid');
      }
    }
  }

  async requestResetPassword(
    authRequestResetPasswordDto: AuthRequestResetPasswordDto,
    urlHost: string,
  ) {
    const user = await this.prisma.user.findFirst({
      where: {
        email: authRequestResetPasswordDto.email,
        isActive: true,
      },
      include: {
        student: true,
        teacher: true,
      },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }
    let envUrl = null;
    if (user.student) {
      envUrl = process.env.PORTAL_URL;
    }
    if (user.teacher) {
      envUrl = process.env.CMS_URL;
    }
    const secretKey = process.env.JWT_EMAIL_TOKEN_SECRET;
    const token = jwt.sign({ userId: user.id, email: user.email }, secretKey, {
      expiresIn: '10m',
    });
    const url = `${envUrl}/change-password?token=${token}`;

    const email = user.email;
    const subject = 'Konfirmasi reset password';
    const templateName = 'reset-password';
    const params = {
      name: user.name,
      change_password_link: url,
    };
    const sendActivationEmail = await this.smtpEmailService.sendEmail(
      email,
      subject,
      params,
      templateName,
    );

    return {
      status: 1,
      message: 'Email has been sent.',
    };
  }
}
