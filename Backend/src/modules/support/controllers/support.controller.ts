import { Controller, Get, UseGuards } from '@nestjs/common';
import { SupportService } from '../services/support.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';

@Controller('support')
@UseGuards(JwtAuthGuard)
export class SupportController {
  constructor(private readonly support: SupportService) {}

  @Get('faq')
  faq() {
    return this.support.getFaq();
  }
}
