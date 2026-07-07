import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { UserRepository } from '../database/repositories/user.repository';
import { UserEntity } from '../database/entities/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private userRepository: UserRepository,
  ) {}

  async register(email: string, password: string, name: string): Promise<UserEntity> {
    const existing = await this.userRepository.findOne({ where: { email } });
    if (existing) {
      throw new ConflictException('Email already registered');
    }
    const user = this.userRepository.create({ email, password, name });
    return this.userRepository.save(user);
  }

  async validateUser(email: string, password: string): Promise<UserEntity> {
    const user = await this.userRepository.findOne({
      where: { email },
      select: ['id', 'email', 'name', 'avatar', 'parishId', 'password', 'memberSince', 'createdAt', 'updatedAt'],
    });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const valid = await user.validatePassword(password);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return user;
  }

  async findById(id: string): Promise<UserEntity | null> {
    return this.userRepository.findById(id);
  }

  async findOrCreateGoogleUser(
    googleId: string,
    email: string,
    name: string,
    avatarUrl?: string,
  ): Promise<UserEntity> {
    let user = await this.userRepository.findOne({
      where: [{ googleId }, { email }],
    });

    if (user) {
      if (!user.googleId) {
        user.googleId = googleId;
        if (avatarUrl && !user.avatar) {
          user.avatar = avatarUrl;
        }
        await this.userRepository.save(user);
      }
      return user;
    }

    user = this.userRepository.create({
      googleId,
      email,
      name,
      avatar: avatarUrl || null,
      password: null,
    });
    return this.userRepository.save(user);
  }
}
