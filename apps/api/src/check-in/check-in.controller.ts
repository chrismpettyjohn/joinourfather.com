import { CheckInRepository, UserEntity } from '@ourfather/database';
import {
  Controller,
  Get,
  Post,
  Body,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';

import { GetUser } from '../auth/get-user.decorator';
import { CreateCheckInInputDTO, CheckInWireDTO } from './check-in.dto';

@Controller('check-in')
export class CheckInController {
  constructor(private checkInRepository: CheckInRepository) {}

  @Get()
  async getMyCheckIns(@GetUser() user: UserEntity | undefined): Promise<CheckInWireDTO[]> {
    if (!user) {
      throw new UnauthorizedException('Not authenticated');
    }
    const checkIns = await this.checkInRepository.findForUser(user.id);
    return checkIns.map((c) => CheckInWireDTO.fromEntity(c));
  }

  @Post()
  async createCheckIn(
    @GetUser() user: UserEntity | undefined,
    @Body() body: CreateCheckInInputDTO,
  ): Promise<CheckInWireDTO> {
    if (!user) {
      throw new UnauthorizedException('Not authenticated');
    }
    const checkIn = this.checkInRepository.create({
      userId: user.id,
      parishId: body.parishId,
      notes: body.notes || '',
    });
    const saved = await this.checkInRepository.save(checkIn);

    const fullCheckIn = await this.checkInRepository.findOne({
      where: { id: saved.id },
      relations: { parish: true },
    });

    if (!fullCheckIn) {
      throw new NotFoundException('Failed to retrieve saved check-in');
    }

    return CheckInWireDTO.fromEntity(fullCheckIn);
  }
}
