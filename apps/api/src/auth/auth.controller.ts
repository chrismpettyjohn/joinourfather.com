import { Controller, Post, Get, Body, UseGuards, Req, HttpCode } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthGuard } from '@nestjs/passport';
import { AuthRegisterInputDTO, AuthWireDTO, MessageResponseWireDTO } from './auth.dto';
import type { RequestWithUser, AuthenticatedRequest } from '../app';
import { GetUser } from './get-user.decorator';
import { UserEntity } from '../database/entities/user.entity';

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
  login(@GetUser() user: UserEntity): AuthWireDTO {
    return AuthWireDTO.fromEntity(user);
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
}
