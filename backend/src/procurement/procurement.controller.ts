import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { CompanyOrLegacyAuthGuard } from '../companies/company-or-legacy-auth.guard.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { RequirePermissions } from '../rbac/require-permissions.decorator.js';
import { PermissionsGuard } from '../rbac/permissions.guard.js';
import { PermissionCode } from '../rbac/permission-codes.js';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto.js';
import { CreatePurchaseOrderBatchDto } from './dto/create-purchase-order-batch.dto.js';
import { UpdatePurchaseOrderDto } from './dto/update-purchase-order.dto.js';
import { UpdatePurchaseOrderDetailsDto } from './dto/update-purchase-order-details.dto.js';
import {
  CreatePurchaseReceiptDto,
  UpdatePurchaseReceiptDto,
} from './dto/create-purchase-receipt.dto.js';
import {
  CreateSupplierInvoiceDto,
  UpdateSupplierInvoiceDto,
} from './dto/create-supplier-invoice.dto.js';
import { CreateSupplierPaymentDto } from './dto/create-supplier-payment.dto.js';
import { PurchaseOrder } from './entities/purchase-order.entity.js';
import { PurchaseReceipt } from './entities/purchase-receipt.entity.js';
import { SupplierInvoice } from './entities/supplier-invoice.entity.js';
import { SupplierPayment } from './entities/supplier-payment.entity.js';
import { ProcurementService } from './procurement.service.js';

interface CompanyRequest extends AuthenticatedRequest {
  company?: CompanyRequestContext;
}

@Controller('purchase-orders')
@UseGuards(CompanyOrLegacyAuthGuard, PermissionsGuard)
export class ProcurementController {
  constructor(private readonly procurement: ProcurementService) {}

  @Get()
  @RequirePermissions(PermissionCode.procurementOrdersRead)
  findAll(@Req() request: CompanyRequest): Promise<PurchaseOrder[]> {
    return this.procurement.findAll(request.company);
  }

  @Post()
  @RequirePermissions(PermissionCode.procurementOrdersCreate)
  create(
    @Body() input: CreatePurchaseOrderDto,
    @Req() request: CompanyRequest,
  ): Promise<PurchaseOrder> {
    return this.procurement.create(input, request.user, request.company);
  }

  @Post('batch')
  @RequirePermissions(PermissionCode.procurementOrdersCreate)
  createBatch(
    @Body() input: CreatePurchaseOrderBatchDto,
    @Req() request: CompanyRequest,
  ): Promise<PurchaseOrder[]> {
    return this.procurement.createBatch(input, request.user, request.company);
  }

  @Patch(':id')
  @RequirePermissions(PermissionCode.procurementOrdersUpdate)
  updateDraft(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: UpdatePurchaseOrderDetailsDto,
    @Req() request: CompanyRequest,
  ): Promise<PurchaseOrder> {
    return this.procurement.updateDraft(id, input, request.user, request.company);
  }

  @Delete(':id')
  @HttpCode(204)
  @RequirePermissions(PermissionCode.procurementOrdersDelete)
  deleteDraft(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: CompanyRequest,
  ): Promise<void> {
    return this.procurement.deleteDraft(id, request.company);
  }

  @Patch(':id/status')
  @RequirePermissions(PermissionCode.procurementOrdersChangeStatus)
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: UpdatePurchaseOrderDto,
    @Req() request: CompanyRequest,
  ): Promise<PurchaseOrder> {
    return this.procurement.updateStatus(id, input, request.user, request.company);
  }

  @Post(':id/receipts')
  @RequirePermissions(PermissionCode.procurementReceiptsCreate)
  createReceipt(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: CreatePurchaseReceiptDto,
    @Req() request: CompanyRequest,
  ): Promise<PurchaseReceipt> {
    return this.procurement.createReceipt(id, input, request.user, request.company);
  }

  @Patch(':id/receipts/:receiptId/status')
  @RequirePermissions(PermissionCode.procurementReceiptsChangeStatus)
  updateReceiptStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('receiptId', ParseUUIDPipe) receiptId: string,
    @Body() input: UpdatePurchaseReceiptDto,
    @Req() request: CompanyRequest,
  ): Promise<PurchaseReceipt> {
    return this.procurement.updateReceiptStatus(
      id,
      receiptId,
      input.status,
      request.user,
      request.company,
    );
  }

  @Post(':id/invoices')
  @RequirePermissions(PermissionCode.procurementInvoicesCreate)
  createInvoice(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: CreateSupplierInvoiceDto,
    @Req() request: CompanyRequest,
  ): Promise<SupplierInvoice> {
    return this.procurement.createInvoice(id, input, request.user, request.company);
  }

  @Patch('invoices/:invoiceId/status')
  @RequirePermissions(PermissionCode.procurementInvoicesChangeStatus)
  updateInvoiceStatus(
    @Param('invoiceId', ParseUUIDPipe) invoiceId: string,
    @Body() input: UpdateSupplierInvoiceDto,
    @Req() request: CompanyRequest,
  ): Promise<SupplierInvoice> {
    return this.procurement.updateInvoiceStatus(
      invoiceId,
      input,
      request.company,
    );
  }

  @Post('invoices/:invoiceId/payments')
  @RequirePermissions(PermissionCode.procurementPaymentsCreate)
  createPayment(
    @Param('invoiceId', ParseUUIDPipe) invoiceId: string,
    @Body() input: CreateSupplierPaymentDto,
    @Req() request: CompanyRequest,
  ): Promise<SupplierPayment> {
    return this.procurement.createPayment(
      invoiceId,
      input,
      request.user,
      request.company,
    );
  }
}
