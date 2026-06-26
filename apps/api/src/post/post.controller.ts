import { Controller, Get, Post, Delete, Param, Query, Body, UnauthorizedException, NotFoundException, ConflictException } from '@nestjs/common';
import { PostRepository } from '../database/repositories/post.repository';
import { LikeRepository } from '../database/repositories/like.repository';
import { CommentRepository } from '../database/repositories/comment.repository';
import { CreatePostInputDTO, CreateCommentInputDTO, PostWireDTO, CommentWireDTO, LikeWireDTO, LikeResponseWireDTO, UnlikeResponseWireDTO } from './post.dto';
import { GetUser } from '../auth/get-user.decorator';
import { UserEntity } from '../database/entities/user.entity';
import { PaginatedWire } from '@parishhaven/types';

@Controller('post')
export class PostController {
  constructor(
    private postRepository: PostRepository,
    private likeRepository: LikeRepository,
    private commentRepository: CommentRepository,
  ) {}

  @Get()
  async getFeed(
    @Query('parishId') parishId?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ): Promise<PaginatedWire<PostWireDTO>> {
    const pPage = page ? parseInt(page, 10) : 1;
    const pPageSize = pageSize ? parseInt(pageSize, 10) : 20;
    const { data, total } = await this.postRepository.getFeed(parishId, pPage, pPageSize);
    
    return {
      data: data.map((post) => PostWireDTO.fromEntity(post, this.timeAgo(post.createdAt))),
      pagination: {
        page: pPage,
        pageSize: pPageSize,
        total,
      },
    };
  }

  @Get(':id')
  async getPost(@Param('id') id: string): Promise<PostWireDTO> {
    const post = await this.postRepository.getPostWithRelations(id);
    if (!post) throw new NotFoundException('Post not found');

    const [likes, comments] = await Promise.all([
      this.likeRepository.findByPostId(id),
      this.commentRepository.findByPostId(id),
    ]);

    return PostWireDTO.fromEntity(
      post,
      this.timeAgo(post.createdAt),
      likes.length,
      comments.length,
      likes.map((l) => l.user?.name || ''),
      comments.map((c) => c.text),
    );
  }

  @Post()
  async createPost(
    @GetUser() user: UserEntity | undefined,
    @Body() body: CreatePostInputDTO,
  ): Promise<PostWireDTO> {
    if (!user) {
      throw new UnauthorizedException('Not authenticated');
    }
    const post = this.postRepository.create({
      authorId: user.id,
      parishId: body.parishId,
      text: body.text,
      hasPhotos: body.hasPhotos,
    });
    const saved = await this.postRepository.save(post);
    return this.getPost(saved.id);
  }

  @Post(':id/like')
  async likePost(@GetUser() user: UserEntity | undefined, @Param('id') id: string): Promise<LikeResponseWireDTO> {
    if (!user) throw new UnauthorizedException('Not authenticated');

    const post = await this.postRepository.findOne({ where: { id } });
    if (!post) throw new NotFoundException('Post not found');

    const existing = await this.likeRepository.findOne({
      where: { postId: id, userId: user.id },
    });
    if (existing) throw new ConflictException('Already liked');

    const like = this.likeRepository.create({ postId: id, userId: user.id });
    await this.likeRepository.save(like);
    return { liked: true };
  }

  @Delete(':id/like')
  async unlikePost(@GetUser() user: UserEntity | undefined, @Param('id') id: string): Promise<UnlikeResponseWireDTO> {
    if (!user) throw new UnauthorizedException('Not authenticated');
    const result = await this.likeRepository.delete({ postId: id, userId: user.id });
    return { unliked: result.affected ? true : false };
  }

  @Get(':id/likes')
  async getLikes(@Param('id') id: string): Promise<LikeWireDTO[]> {
    const likes = await this.likeRepository.findByPostId(id);
    return likes.map((l) => LikeWireDTO.fromEntity(l));
  }

  @Get(':id/comments')
  async getComments(@Param('id') id: string): Promise<CommentWireDTO[]> {
    const comments = await this.commentRepository.findByPostId(id);
    return comments.map((c) => CommentWireDTO.fromEntity(c));
  }

  @Post(':id/comments')
  async addComment(
    @GetUser() user: UserEntity | undefined,
    @Param('id') id: string,
    @Body() body: CreateCommentInputDTO,
  ): Promise<CommentWireDTO> {
    if (!user) throw new UnauthorizedException('Not authenticated');

    const post = await this.postRepository.findOne({ where: { id } });
    if (!post) throw new NotFoundException('Post not found');

    const comment = this.commentRepository.create({ postId: id, userId: user.id, text: body.text });
    const saved = await this.commentRepository.save(comment);

    const full = await this.commentRepository.findOne({
      where: { id: saved.id },
      relations: ['user'],
    });

    return CommentWireDTO.fromEntity(full!);
  }

  private timeAgo(date: Date): string {
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days === 1) return 'Yesterday';
    return `${days}d ago`;
  }
}

