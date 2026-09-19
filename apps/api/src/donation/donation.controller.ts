import type { Request } from 'express';

import { Controller, Post, Param, Body, Req, ForbiddenException } from '@nestjs/common';

import type { RequestWithUser } from '../app';

import { DonationService } from './donation.service';
import { FeatureFlagsService } from '../feature-flags/feature-flags.service';

@Controller('parish')
export class DonationController {
  constructor(
    private donationService: DonationService,
    private featureFlagsService: FeatureFlagsService,
  ) {}

  @Post(':id/stripe/onboard')
  async onboardStripe(@Param('id') parishId: string, @Req() req: Request) {
    if (!this.featureFlagsService.isEnabled('enable-give', req)) {
      throw new ForbiddenException('Donation feature is currently disabled.');
    }
    const url = await this.donationService.onboardParish(parishId);
    return { url };
  }

  @Post(':id/donate')
  async createDonation(
    @Param('id') parishId: string,
    @Body('amount') amount: number,
    @Req() req: RequestWithUser,
  ) {
    if (!this.featureFlagsService.isEnabled('enable-give', req)) {
      throw new ForbiddenException('Donation feature is currently disabled.');
    }
    const userId = req.user?.id ?? null;
    const url = await this.donationService.createDonationSession(parishId, amount, userId);
    return { url };
  }
}
