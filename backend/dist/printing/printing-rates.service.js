var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, QueryFailedError, Repository } from 'typeorm';
import { PrintingRate } from './entities/printing-rate.entity.js';
let PrintingRatesService = class PrintingRatesService {
    rates;
    constructor(rates) {
        this.rates = rates;
    }
    findAll(includeInactive = false, company) {
        return this.rates.find({
            where: {
                companyId: company?.companyId ?? IsNull(),
                ...(includeInactive ? {} : { isActive: true }),
            },
            order: { serviceType: 'ASC', paperFormat: 'ASC', colorMode: 'ASC' },
        });
    }
    async create(input, company) {
        return this.saveUnique(this.rates.create({
            companyId: company?.companyId ?? null,
            serviceType: input.serviceType,
            paperFormat: input.paperFormat,
            colorMode: input.colorMode,
            pricePerPage: input.pricePerPage.toFixed(2),
            isActive: true,
        }));
    }
    async update(id, input, company) {
        const rate = await this.rates.findOneBy({
            id,
            companyId: company?.companyId ?? IsNull(),
        });
        if (!rate)
            throw new NotFoundException('Tarif d’impression introuvable.');
        Object.assign(rate, input);
        if (input.pricePerPage !== undefined) {
            rate.pricePerPage = input.pricePerPage.toFixed(2);
        }
        return this.saveUnique(rate);
    }
    async saveUnique(rate) {
        try {
            return await this.rates.save(rate);
        }
        catch (error) {
            if (error instanceof QueryFailedError &&
                error.driverError.code === '23505') {
                throw new ConflictException('Un tarif existe déjà pour ce type, format et mode couleur.');
            }
            throw error;
        }
    }
};
PrintingRatesService = __decorate([
    Injectable(),
    __param(0, InjectRepository(PrintingRate)),
    __metadata("design:paramtypes", [Repository])
], PrintingRatesService);
export { PrintingRatesService };
//# sourceMappingURL=printing-rates.service.js.map