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
import { ConflictException, Injectable, NotFoundException, } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, QueryFailedError, Repository } from 'typeorm';
import { ProductCategory } from './entities/product-category.entity.js';
let ProductCategoriesService = class ProductCategoriesService {
    categories;
    constructor(categories) {
        this.categories = categories;
    }
    findAll(companyId) {
        return this.categories.find({
            where: { companyId: companyId ?? IsNull() },
            order: { name: 'ASC' },
        });
    }
    async create(input, companyId) {
        try {
            return await this.categories.save(this.categories.create({
                name: input.name,
                ...(companyId ? { companyId } : {}),
            }));
        }
        catch (error) {
            this.throwForConstraintError(error);
            throw error;
        }
    }
    async update(id, input, companyId) {
        const category = await this.categories.findOneBy({
            id,
            companyId: companyId ?? IsNull(),
        });
        if (!category)
            throw new NotFoundException('Catégorie introuvable.');
        category.name = input.name;
        try {
            return await this.categories.save(category);
        }
        catch (error) {
            this.throwForConstraintError(error);
            throw error;
        }
    }
    async remove(id, companyId) {
        const category = await this.categories.findOneBy({
            id,
            companyId: companyId ?? IsNull(),
        });
        if (!category)
            throw new NotFoundException('Catégorie introuvable.');
        try {
            await this.categories.remove(category);
        }
        catch (error) {
            if (error instanceof QueryFailedError &&
                error.driverError.code === '23503') {
                throw new ConflictException('Cette catégorie est utilisée par des produits et ne peut pas être supprimée.');
            }
            throw error;
        }
        return { success: true };
    }
    throwForConstraintError(error) {
        if (error instanceof QueryFailedError &&
            error.driverError.code === '23505') {
            throw new ConflictException('Cette catégorie existe déjà.');
        }
    }
};
ProductCategoriesService = __decorate([
    Injectable(),
    __param(0, InjectRepository(ProductCategory)),
    __metadata("design:paramtypes", [Repository])
], ProductCategoriesService);
export { ProductCategoriesService };
//# sourceMappingURL=product-categories.service.js.map