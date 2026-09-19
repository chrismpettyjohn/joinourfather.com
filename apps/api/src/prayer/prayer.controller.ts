import { PaginatedWire } from '@ourfather/types';
import { PrayerRepository, UserEntity } from '@ourfather/database';
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Query,
  Body,
  UseGuards,
  HttpCode,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { GetUser } from '../auth/get-user.decorator';
import { SuperAdminGuard } from '../auth/super-admin.guard';
import { CreatePrayerInputDTO, UpdatePrayerInputDTO, PrayerWireDTO } from './prayer.dto';

@Controller('prayer')
export class PrayerController {
  constructor(private readonly prayerRepository: PrayerRepository) {}

  @Get()
  async getList(
    @GetUser() user: UserEntity | undefined,
    @Query('page') pageRaw?: string,
    @Query('pageSize') pageSizeRaw?: string,
    @Query('includeUnpublished') includeUnpublishedRaw?: string,
  ): Promise<PaginatedWire<PrayerWireDTO>> {
    const page = pageRaw ? parseInt(pageRaw, 10) : 1;
    const pageSize = pageSizeRaw ? parseInt(pageSizeRaw, 10) : 50;
    // Drafts are only ever visible to global admins who ask for them.
    const includeUnpublished = includeUnpublishedRaw === 'true' && !!user?.isSuperAdmin;

    const [prayers, total] = await this.prayerRepository.findAllPaginated(
      page,
      pageSize,
      includeUnpublished,
    );
    return {
      data: prayers.map((p) => PrayerWireDTO.fromEntity(p)),
      pagination: { page, pageSize, total },
    };
  }

  @Get(':slug')
  async getBySlug(
    @Param('slug') slug: string,
    @GetUser() user: UserEntity | undefined,
  ): Promise<PrayerWireDTO> {
    const prayer = await this.prayerRepository.findBySlug(slug);
    if (!prayer || (!prayer.isPublished && !user?.isSuperAdmin)) {
      throw new NotFoundException(`Prayer "${slug}" not found`);
    }
    return PrayerWireDTO.fromEntity(prayer);
  }

  @UseGuards(SuperAdminGuard)
  @Post()
  async create(@Body() body: CreatePrayerInputDTO): Promise<PrayerWireDTO> {
    const existing = await this.prayerRepository.findBySlug(body.slug);
    if (existing) {
      throw new ConflictException(`A prayer with slug "${body.slug}" already exists`);
    }
    const prayer = await this.prayerRepository.createOne(body);
    return PrayerWireDTO.fromEntity(prayer);
  }

  @UseGuards(SuperAdminGuard)
  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() body: UpdatePrayerInputDTO,
  ): Promise<PrayerWireDTO> {
    const prayer = await this.prayerRepository.findById(id);
    if (!prayer) {
      throw new NotFoundException(`Prayer with ID ${id} not found`);
    }
    if (body.slug && body.slug !== prayer.slug) {
      const clash = await this.prayerRepository.findBySlug(body.slug);
      if (clash) {
        throw new ConflictException(`A prayer with slug "${body.slug}" already exists`);
      }
    }
    const updated = await this.prayerRepository.updateOne(id, body);
    return PrayerWireDTO.fromEntity(updated!);
  }

  @UseGuards(SuperAdminGuard)
  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id') id: string): Promise<void> {
    const prayer = await this.prayerRepository.findById(id);
    if (!prayer) {
      throw new NotFoundException(`Prayer with ID ${id} not found`);
    }
    await this.prayerRepository.deleteOne(id);
  }
}
