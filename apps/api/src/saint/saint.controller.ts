import { Controller, Get, Param, Query, NotFoundException } from '@nestjs/common';
import { PaginatedWire } from '@parishhaven/types';
import { SaintRepository } from '../database/repositories/saint.repository';
import { SaintWireDTO } from './saint.dto';
import { SaintEntity } from '../database/entities/saint.entity';

@Controller('saint')
export class SaintController {
  constructor(private readonly saintRepository: SaintRepository) {}

  @Get('today')
  async getToday(): Promise<SaintWireDTO> {
    const today = new Date();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const dateStr = `${month}-${day}`;

    const saint = await this.saintRepository.findToday(dateStr);
    if (saint) {
      return SaintWireDTO.fromEntity(saint);
    }

    // Stub fallback to always return St. Onuphrius for demo purposes
    const mockSaint = new SaintEntity();
    mockSaint.id = '00000000-0000-0000-0000-000000000000';
    mockSaint.name = 'St. Onuphrius';
    mockSaint.feastDate = dateStr;
    mockSaint.patronage = ['Hermits', 'Weavers'];
    mockSaint.biography =
      'St. Onuphrius was a 4th-century hermit who lived in the Egyptian desert for 70 years. He is the patron saint of hermits and is remembered for his extreme asceticism and deep prayer life.';
    mockSaint.prayer =
      'O St. Onuphrius, you who abandoned all worldly pursuits to seek God alone in the wilderness, pray for us that we may find time for silence and prayer in our busy lives. Amen.';
    mockSaint.avatar = '🕯️';
    mockSaint.createdAt = new Date('2026-06-12T00:00:00Z');
    mockSaint.updatedAt = new Date('2026-06-12T00:00:00Z');

    return SaintWireDTO.fromEntity(mockSaint);
  }

  @Get(':id')
  async getById(@Param('id') id: string): Promise<SaintWireDTO> {
    // If querying the mock ID
    if (id === '00000000-0000-0000-0000-000000000000') {
      return this.getToday();
    }
    const saint = await this.saintRepository.findOne({ where: { id } });
    if (!saint) {
      throw new NotFoundException(`Saint with ID ${id} not found`);
    }
    return SaintWireDTO.fromEntity(saint);
  }

  @Get()
  async getList(
    @Query('page') pageRaw?: string,
    @Query('pageSize') pageSizeRaw?: string,
  ): Promise<PaginatedWire<SaintWireDTO>> {
    const page = pageRaw ? parseInt(pageRaw, 10) : 1;
    const pageSize = pageSizeRaw ? parseInt(pageSizeRaw, 10) : 20;

    const [saints, totalItems] = await this.saintRepository.findAllPaginated(page, pageSize);
    return {
      data: saints.map((s) => SaintWireDTO.fromEntity(s)),
      pagination: {
        page,
        pageSize,
        total: totalItems,
      },
    };
  }
}
