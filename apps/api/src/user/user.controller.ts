import { Controller, Get, Put, Param, Body, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { UserRepository } from '../database/repositories/user.repository';
import { PostRepository } from '../database/repositories/post.repository';
import { UpdateUserInputDTO, UserWireDTO } from './user.dto';
import { GetUser } from '../auth/get-user.decorator';
import { UserEntity } from '../database/entities/user.entity';

@Controller('user')
export class UserController {
  constructor(
    private userRepository: UserRepository,
    private postRepository: PostRepository,
  ) {}

  @Get('me')
  async getMe(@GetUser() user: UserEntity | undefined): Promise<UserWireDTO | null> {
    if (!user) return null;
    const postCount = await this.postRepository.count({ where: { authorId: user.id } });
    return UserWireDTO.fromEntity(user, postCount);
  }

  @Put('me')
  async updateMe(
    @GetUser() user: UserEntity | undefined,
    @Body() body: UpdateUserInputDTO,
  ): Promise<UserWireDTO> {
    if (!user) throw new UnauthorizedException('Not authenticated');

    if (body.name !== undefined) user.name = body.name;
    if (body.avatar !== undefined) user.avatar = body.avatar;
    if (body.parishId !== undefined) user.parishId = body.parishId;

    const saved = await this.userRepository.save(user);
    const postCount = await this.postRepository.count({ where: { authorId: user.id } });
    return UserWireDTO.fromEntity(saved, postCount);
  }

  @Get(':id')
  async getUser(@Param('id') id: string): Promise<UserWireDTO> {
    const user = await this.userRepository.findById(id);
    if (!user) throw new NotFoundException('User not found');
    const postCount = await this.postRepository.count({ where: { authorId: id } });
    return UserWireDTO.fromEntity(user, postCount);
  }
}

