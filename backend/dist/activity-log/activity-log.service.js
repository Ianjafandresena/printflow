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
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ActivityLog } from './entities/activity-log.entity.js';
let ActivityLogService = class ActivityLogService {
    logs;
    constructor(logs) {
        this.logs = logs;
    }
    record(input) {
        const response = typeof input.response === 'object' && input.response !== null
            ? input.response
            : {};
        const reference = typeof response.reference === 'string' ? response.reference : null;
        const status = typeof response.status === 'string'
            ? response.status
            : typeof response.paymentStatus === 'string'
                ? response.paymentStatus
                : null;
        const id = typeof response.id === 'string' ? response.id : null;
        return this.logs.save(this.logs.create({
            actorId: input.actor.id,
            method: input.method,
            route: input.route.slice(0, 255),
            statusCode: input.statusCode,
            entityId: id,
            details: { reference, status },
        }));
    }
    findRecent() {
        return this.logs.find({
            relations: { actor: true },
            order: { createdAt: 'DESC' },
            take: 500,
        });
    }
};
ActivityLogService = __decorate([
    Injectable(),
    __param(0, InjectRepository(ActivityLog)),
    __metadata("design:paramtypes", [Repository])
], ActivityLogService);
export { ActivityLogService };
//# sourceMappingURL=activity-log.service.js.map