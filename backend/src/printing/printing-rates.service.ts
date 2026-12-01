import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, QueryFailedError, Repository } from 'typeorm';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { CreatePrintingRateDto } from './dto/create-printing-rate.dto.js';
import { UpdatePrintingRateDto } from './dto/update-printing-rate.dto.js';
import { PrintingRate } from './entities/printing-rate.entity.js';

@Injectable()
export class PrintingRatesService {
  constructor(
    @InjectRepository(PrintingRate)
    private readonly rates: Repository<PrintingRate>,
  ) {}

  findAll(
    includeInactive = false,
    company?: CompanyRequestContext,
  ): Promise<PrintingRate[]> {
    return this.rates.find({
      where: {
        companyId: company?.companyId ?? IsNull(),
        ...(includeInactive ? {} : { isActive: true }),
      },
      order: { serviceType: 'ASC', paperFormat: 'ASC', colorMode: 'ASC' },
    });
  }

  async create(
    input: CreatePrintingRateDto,
    company?: CompanyRequestContext,
  ): Promise<PrintingRate> {
    return this.saveUnique(
      this.rates.create({
        companyId: company?.companyId ?? null,
        serviceType: input.serviceType,
        paperFormat: input.paperFormat,
        colorMode: input.colorMode,
        pricePerPage: input.pricePerPage.toFixed(2),
        isActive: true,
      }),
    );
  }

  async update(
    id: string,
    input: UpdatePrintingRateDto,
    company?: CompanyRequestContext,
  ): Promise<PrintingRate> {
    const rate = await this.rates.findOneBy({
      id,
      companyId: company?.companyId ?? IsNull(),
    });
    if (!rate) throw new NotFoundException('Tarif d’impression introuvable.');
    Object.assign(rate, input);
    if (input.pricePerPage !== undefined) {
      rate.pricePerPage = input.pricePerPage.toFixed(2);
    }
    return this.saveUnique(rate);
  }

  private async saveUnique(rate: PrintingRate): Promise<PrintingRate> {
    try {
      return await this.rates.save(rate);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new ConflictException(
          'Un tarif existe déjà pour ce type, format et mode couleur.',
        );
      }
      throw error;
    }
  }
}
