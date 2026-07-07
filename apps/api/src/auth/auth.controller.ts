import { Controller, Post, Get, Body, UseGuards, Req, HttpCode, Res } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthGuard } from '@nestjs/passport';
import { AuthRegisterInputDTO, AuthWireDTO, MessageResponseWireDTO } from './auth.dto';
import type { RequestWithUser, AuthenticatedRequest } from '../app';
import { GetUser } from './get-user.decorator';
import { UserEntity } from '../database/entities/user.entity';
import type { Response } from 'express';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  async register(
    @Body() body: AuthRegisterInputDTO,
    @Req() req: RequestWithUser,
  ): Promise<AuthWireDTO> {
    const user = await this.authService.register(body.email, body.password, body.name);
    return new Promise<AuthWireDTO>((resolve, reject) => {
      req.login(user, (err: any) => {
        if (err) return reject(err);
        resolve(AuthWireDTO.fromEntity(user));
      });
    });
  }

  @UseGuards(AuthGuard('local'))
  @Post('login')
  @HttpCode(200)
  login(
    @GetUser() user: UserEntity,
    @Req() req: RequestWithUser,
  ): Promise<AuthWireDTO> {
    return new Promise<AuthWireDTO>((resolve, reject) => {
      req.login(user, (err: any) => {
        if (err) return reject(err);
        resolve(AuthWireDTO.fromEntity(user));
      });
    });
  }

  @Post('logout')
  logout(@Req() req: AuthenticatedRequest): Promise<MessageResponseWireDTO> {
    return new Promise<MessageResponseWireDTO>((resolve) => {
      req.logout(() => {
        req.session.destroy(() => {
          resolve({ message: 'Logged out' });
        });
      });
    });
  }

  @Get('me')
  me(@GetUser() user: UserEntity | undefined): AuthWireDTO {
    return AuthWireDTO.fromEntity(user || null);
  }

  @Get('google')
  @UseGuards(AuthGuard('google'))
  async googleAuth() {
    // Starts Google login redirection
  }

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleAuthRedirect(
    @Req() req: RequestWithUser,
    @Res() res: Response,
  ) {
    if (!req.user) {
      return res.redirect((process.env.FRONTEND_URL || 'http://localhost:5173') + '?error=no_user');
    }
    req.logIn(req.user, (loginErr) => {
      if (loginErr) {
        console.error('Passport Google login error:', loginErr);
        return res.redirect((process.env.FRONTEND_URL || 'http://localhost:5173') + '?error=login_failed');
      }
      req.session.save((saveErr: any) => {
        if (saveErr) {
          console.error('Google session save error:', saveErr);
        }
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
        res.redirect(frontendUrl);
      });
    });
  }
}
