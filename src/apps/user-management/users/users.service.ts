import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '@utils/prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

import * as bcrypt from 'bcrypt';
import { DataTableService } from '@utils/datatable/datatable.service';
import { DataTableDto } from '@/utils/datatable/datatable.dto';

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private dataTable: DataTableService,
  ) {}

  findAll(params?: DataTableDto) {
    this.dataTable.fromQuery(
      `
      SELECT 
        u."id", u."username", u."email", u."name", u."isActive", u."roleId", u."officeId", u."createdAt",
        r."name" as "roleName",
        o."name" as "officeName"
      FROM users u LEFT JOIN roles r ON u."roleId" = r."id" 
      LEFT JOIN offices o ON u."officeId" = o."id"`,
      {
        orderableColumn: [
          'id',
          'username',
          'email',
          'name',
          'isActive',
          'createdAt',
          'roleName',
          'officeName',
        ],
        searchableColumn: [
          'username',
          'email',
          'name',
          'roleName',
        ],
        filterableColumn: ['isActive', 'roleId', 'officeId'],
      },
      {
        ...params,
      },
    );

    return this.dataTable.execute();
  }

  findActiveUsers(id: string) {
    return this.prisma.user.findFirst({
      select: {
        id: true,
        username: true,
        email: true,
        name: true,
        phone: true,
        address: true,
        profilePicture: true,
        role: {
          select: {
            id: true,
            name: true,
          },
        },
        office: {
          select: {
            id: true,
            name: true,
          },
        },
        student: {
          select: {
            id: true,
            identityNumber: true,
            birthDate: true,
            gender: true
          }
        },
        teacher: {
          select: {
            id: true
          }
        }
      },
      where: { id, isActive: true },
    });
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });
    if (user) {
      delete user.password;
    }

    if (!user) {
      throw new BadRequestException(['User not found']);
    }
    return user;
  }

  async findByUsernameOrEmail(email: string) {
    const user = await this.prisma.user.findFirst({
      select: {
        id: true,
        username: true,
        email: true,
        name: true,
        roleId: true,
        officeId: true,
        isActive: true,
        password: true,
        profilePicture: true,
        role: {
          select: {
            id: true,
            name: true,
          },
        },
        office: {
          select: {
            id: true,
            name: true,
          },
        },
        teacher: {
          select: {
            id: true,
          }
        },
        student: {
          select: {
            id: true
          }
        }
      },
      where: { OR: [{ username: email }, { email }] },
    });

    return user;
  }

  async create(createUserDto: CreateUserDto) {
    const emailIsExists = await this.prisma.user.findUnique({
      where: { email: createUserDto.email },
    });

    if (emailIsExists) {
      throw new BadRequestException('User with this email already exists');
    }

    const usernameIsExists = await this.prisma.user.findUnique({
      where: { username: createUserDto.username },
    });

    if (usernameIsExists) {
      throw new BadRequestException('User with this username already exists');
    }

    // Hash password
    createUserDto.password = await bcrypt.hash(createUserDto.password, 10);

    if (createUserDto.roleId) {
      const role = await this.prisma.role.findFirst({
        where: { id: createUserDto.roleId },
      });

      if (!role) {
        throw new BadRequestException('Role not found');
      }
    }

    if (createUserDto.officeId) {
      const office = await this.prisma.office.findUnique({
        where: { id: createUserDto.officeId },
      });

      if (!office) {
        throw new BadRequestException('Office not found');
      }
    }

    const user = await this.prisma.user.create({
      data: {
        ...createUserDto,
      },
    });

    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    if (updateUserDto.email) {
      const emailIsExists = await this.prisma.user.findFirst({
        where: { email: updateUserDto.email, NOT: { id } },
      });

      if (emailIsExists) {
        throw new BadRequestException('User with this email already exists');
      }
    }

    if (updateUserDto.username) {
      const usernameIsExists = await this.prisma.user.findFirst({
        where: { username: updateUserDto.username, NOT: { id } },
      });

      if (usernameIsExists) {
        throw new BadRequestException('User with this username already exists');
      }
    }

    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    if (updateUserDto.roleId) {
      const role = await this.prisma.role.findFirst({
        where: { id: updateUserDto.roleId },
      });

      if (!role) {
        throw new BadRequestException('Role not found');
      }
    }

    if (updateUserDto.officeId) {
      const office = await this.prisma.office.findUnique({
        where: { id: updateUserDto.officeId },
      });

      if (!office) {
        throw new BadRequestException('Office not found');
      }
    }

    const studentIsExist = await this.prisma.student.findFirst({
      where: { userId: id }
    });

    if (!studentIsExist) {
      const teacherIsExist = await this.prisma.teacher.findFirst({
        where: { userId: id }
      });

      if (!teacherIsExist) {
        throw new BadRequestException('Teacher or student not found');
      }

      await this.prisma.teacher.update({
        where: {
          id: teacherIsExist.id
        },
        data: {
          birthDate: updateUserDto.birthDate,
          identityNumber: updateUserDto.identityNumber
        }
      });

      delete updateUserDto.birthDate;
      delete updateUserDto.identityNumber;
    } else {
      await this.prisma.student.update({
        where: {
          id: studentIsExist.id
        },
        data: {
          birthDate: updateUserDto.birthDate,
          identityNumber: updateUserDto.identityNumber
        }
      });
      delete updateUserDto.birthDate;
      delete updateUserDto.identityNumber;
    }

    await this.prisma.user.update({
      where: {
        id,
      },
      data: {
        ...updateUserDto,
      },
    });

    return this.prisma.user.findFirst({
      select: {
        id: true,
        username: true,
        email: true,
        name: true,
        phone: true,
        address: true,
        role: {
          select: {
            id: true,
            name: true,
          },
        },
        office: {
          select: {
            id: true,
            name: true,
          },
        },
        student: {
          select: {
            id: true,
            identityNumber: true,
            birthDate: true,
            gender: true
          }
        },
        teacher: {
          select: {
            id: true,
            identityNumber: true,
            birthDate: true,
            gender: true
          }
        }
      },
      where: { id },
    });
  }

  async remove(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new BadRequestException(['User not found']);
    }

    return this.prisma.user.delete({
      where: {
        id,
      },
    });
  }

  async getAllPermissions(roleId: string): Promise<Array<any>> {
    const role = await this.prisma.role.findFirst({
      select: {
        id: true,
        permissions: true,
      },
      where: { id: roleId },
    });

    return role.permissions as Array<any>;
  }

  async changePassword(
    userId: string,
    oldPassword: string,
    newPassword: string,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new BadRequestException(['User not found']);
    }

    const isPasswordMatch = await bcrypt.compare(oldPassword, user.password);

    if (!isPasswordMatch) {
      throw new BadRequestException(['Old password is incorrect']);
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    return this.prisma.user.update({
      where: { id: userId },
      data: {
        password: hashedPassword,
      },
    });
  }
}
