import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { CreatePrintingJobDto } from './dto/create-printing-job.dto.js';
import { CollectPrintingPaymentDto } from './dto/collect-printing-payment.dto.js';
import { UpdatePrintingJobDto } from './dto/update-printing-job.dto.js';
import { RefundPrintingJobDto } from './dto/refund-printing-job.dto.js';
import { PrintingJob } from './entities/printing-job.entity.js';
import { PrintingService } from './printing.service.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { UserRole } from '../users/user-role.enum.js';

@Controller('printing-jobs')
@UseGuards(JwtAuthGuard)
export class PrintingController {
  constructor(private readonly printing: PrintingService) {}

  @Get()
  findAll(@Req() request: AuthenticatedRequest): Promise<PrintingJob[]> {
    return this.printing.findAll(request.user);
  }

  @Post()
  create(
    @Body() input: CreatePrintingJobDto,
    @Req() request: AuthenticatedRequest,
  ): Promise<PrintingJob> {
    return this.printing.create(input, request.user);
  }

  @Patch(':id/payment')
  collectPayment(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: CollectPrintingPaymentDto,
    @Req() request: AuthenticatedRequest,
  ): Promise<PrintingJob> {
    return this.printing.collectPayment(id, input, request.user);
  }

  @Post(':id/refund')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  refund(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: RefundPrintingJobDto,
    @Req() request: AuthenticatedRequest,
  ): Promise<PrintingJob> {
    return this.printing.refund(id, input, request.user);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: UpdatePrintingJobDto,
    @Req() request: AuthenticatedRequest,
  ): Promise<PrintingJob> {
    return this.printing.updateStatus(id, input, request.user);
  }
}
