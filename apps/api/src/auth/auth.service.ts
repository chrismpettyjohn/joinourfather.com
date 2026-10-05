import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { UserEntity, hashPassword, UserRepository, passwordNeedsRehash } from '@ourfather/database';

@Injectable()
export class AuthService {
  constructor(private userRepository: UserRepository) {}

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
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        parishId: true,
        password: true,
        memberSince: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const valid = await user.validatePassword(password);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }
    // The one moment the plaintext is in hand: move a pre-argon2id hash forward.
    if (user.password && passwordNeedsRehash(user.password)) {
      user.password = await hashPassword(password);
      await this.userRepository.update(user.id, { password: user.password });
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
