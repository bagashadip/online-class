/*
 * Author: Barkah Hadi
 * Email: barkah.hadi@gmail.com
 * Last Modified: Wed Jul 05 2023 1:49:35 PM
 * File: auth.controller.ts
 * Description: Auth Controller
 */

import {
  Controller,
  Body,
  Post,
  Get,
  UseGuards,
  Request,
  Res,
  Redirect,
  HttpStatus,
  Param,
} from '@nestjs/common';
import { AuthLoginDto } from './dto/auth-login.dto';
import { AuthService } from './auth.service';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { ApiCreatedResponse, ApiExcludeEndpoint, ApiTags } from '@nestjs/swagger';
import { AuthRefreshDto } from './dto/auth-refresh.dto';
import { UsersService } from '../user-management/users/users.service';
import { AuthRegisterTeacherDto } from './dto/auth-register-teacher.dto';
import { UserEntity } from '../user-management/users/entities/user.entity';
import { AuthRegisterStudentDto } from './dto/auth-register-student.dto';
import { AuthResetPasswordDto } from './dto/auth-reset-password.dto';

@Controller('auth')
@ApiTags('Auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
  ) {}

  @Get('permissions')
  @UseGuards(JwtAuthGuard)
  getPermissions(@Request() req) {
    return this.usersService.getAllPermissions(req.user.roleId);
  }

  @UseGuards(LocalAuthGuard)
  @Post('login')
  async login(@Body() authLoginDto: AuthLoginDto, @Res() res) {
    const authData = await this.authService.login(authLoginDto);

    return res.status(200).json(authData);
  }

  @Post('register-teacher')
  @ApiCreatedResponse({ type: UserEntity })
  createTeacher(@Body() registerTeacherDto: AuthRegisterTeacherDto) {
    return this.authService.registerTeacher(registerTeacherDto);
  }

  @Post('register-student')
  @ApiCreatedResponse({ type: UserEntity })
  createStudent(@Body() registerStudentDto: AuthRegisterStudentDto, @Request() req) {
    const host = req.get('host');
    const protocol = req.protocol;
    const urlHost = `${protocol}://${host}`;
    return this.authService.registerStudent(registerStudentDto, urlHost);
  }

  @Post('refresh')
  async refresh(@Body() authRefreshDto: AuthRefreshDto, @Res() res) {
    const refreshData = await this.authService.refresh(authRefreshDto.token);
    return res.status(200).json(refreshData);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@Request() req) {
    return req.user;
  }

  @Post('request-reset-password')
  requestResetPassword(@Body() authResetPassword: AuthResetPasswordDto, @Request() req) {
    const host = req.get('host');
    const protocol = req.protocol;
    const urlHost = `${protocol}://${host}`;
    return this.authService.requestResetPassword(authResetPassword, urlHost);
  }

  @Get('reset-password/:token')
  @ApiExcludeEndpoint()
  @Redirect('http://192.168.11.189:30080/login', HttpStatus.TEMPORARY_REDIRECT)
  async resetPassword(@Param('token') token: string) {
    const resetPassword = await this.authService.resetPassword(token);

    if (resetPassword.status === 1) {
      return { url: 'http://192.168.11.189:30080/login' };
    } else {
      return 'request failed';
    }
  }

}
