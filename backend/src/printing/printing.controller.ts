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
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { CompanyOrLegacyAuthGuard } from '../companies/company-or-legacy-auth.guard.js';
import { CreatePrintingJobDto } from './dto/create-printing-job.dto.js';
import { CollectPrintingPaymentDto } from './dto/collect-printing-payment.dto.js';
import { UpdatePrintingJobDto } from './dto/update-printing-job.dto.js';
import { RefundPrintingJobDto } from './dto/refund-printing-job.dto.js';
import { PrintingJob } from './entities/printing-job.entity.js';
import { PrintingService } from './printing.service.js';
import { RequirePermissions } from '../rbac/require-permissions.decorator.js';
import { PermissionsGuard } from '../rbac/permissions.guard.js';
import { PermissionCode } from '../rbac/permission-codes.js';

interface CompanyAwareRequest extends AuthenticatedRequest {
  company?: CompanyRequestContext;
}

@Controller('printing-jobs')
@UseGuards(CompanyOrLegacyAuthGuard, PermissionsGuard)
export class PrintingController {
  constructor(private readonly printing: PrintingService) {}

  @Get()
  @RequirePermissions(PermissionCode.printingJobsRead)
  findAll(@Req() request: CompanyAwareRequest): Promise<PrintingJob[]> {
    return this.printing.findAll(request.user, request.company);
  }

  @Post()
  @RequirePermissions(PermissionCode.printingJobsCreate)
  create(
    @Body() input: CreatePrintingJobDto,
    @Req() request: CompanyAwareRequest,
  ): Promise<PrintingJob> {
    return this.printing.create(input, request.user, request.company);
  }

  @Patch(':id/payment')
  @RequirePermissions(PermissionCode.printingPaymentCollect)
  collectPayment(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: CollectPrintingPaymentDto,
    @Req() request: CompanyAwareRequest,
  ): Promise<PrintingJob> {
    return this.printing.collectPayment(
      id,
      input,
      request.user,
      request.company,
    );
  }

  @Post(':id/refund')
  @RequirePermissions(PermissionCode.printingRefund)
  refund(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: RefundPrintingJobDto,
    @Req() request: CompanyAwareRequest,
  ): Promise<PrintingJob> {
    return this.printing.refund(id, input, request.user, request.company);
  }

  @Patch(':id/status')
  @RequirePermissions(PermissionCode.printingStatusUpdate)
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: UpdatePrintingJobDto,
    @Req() request: CompanyAwareRequest,
  ): Promise<PrintingJob> {
    return this.printing.updateStatus(
      id,
      input,
      request.user,
      request.company,
    );
  }
}
