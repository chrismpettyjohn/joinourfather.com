import { PaginatedWire } from '@ourfather/types';
import { ParishRepository } from '@ourfather/database';
import { Controller, Get, Param, Query, NotFoundException } from '@nestjs/common';

import { ParishWireDTO } from './parish.dto';

@Controller('parish')
export class ParishController {
  constructor(private parishRepository: ParishRepository) {}

  @Get()
  async findAll(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('tags') tags?: string,
  ): Promise<PaginatedWire<ParishWireDTO>> {
    const pPage = page ? parseInt(page, 10) : 1;
    const pPageSize = pageSize ? parseInt(pageSize, 10) : 20;
    const parsedTags = tags
      ? tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      : undefined;
    const { data, total } = await this.parishRepository.findAllPaginated(
      pPage,
      pPageSize,
      parsedTags,
    );

    return {
      data: data.map((parish) => ParishWireDTO.fromEntity(parish)),
      pagination: {
        page: pPage,
        pageSize: pPageSize,
        total,
      },
    };
  }

  @Get(':id')
  async findById(@Param('id') id: string): Promise<ParishWireDTO> {
    const parish = await this.parishRepository.findById(id);
    if (!parish) {
      throw new NotFoundException('Parish not found');
    }
    return ParishWireDTO.fromEntity(parish);
  }

  @Get('slug/:slug')
  async findBySlug(@Param('slug') slug: string): Promise<ParishWireDTO> {
    const parish = await this.parishRepository.findBySlug(slug);
    if (!parish) {
      throw new NotFoundException('Parish not found');
    }
    return ParishWireDTO.fromEntity(parish);
  }
}
