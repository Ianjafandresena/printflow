var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
let ActivityLog = class ActivityLog {
    id;
    actorId;
    actor;
    method;
    route;
    statusCode;
    entityId;
    details;
    createdAt;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], ActivityLog.prototype, "id", void 0);
__decorate([
    Column({ name: 'actor_id', type: 'uuid' }),
    __metadata("design:type", String)
], ActivityLog.prototype, "actorId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'actor_id' }),
    __metadata("design:type", Object)
], ActivityLog.prototype, "actor", void 0);
__decorate([
    Column({ type: 'varchar', length: 10 }),
    __metadata("design:type", String)
], ActivityLog.prototype, "method", void 0);
__decorate([
    Column({ type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], ActivityLog.prototype, "route", void 0);
__decorate([
    Column({ name: 'status_code', type: 'integer' }),
    __metadata("design:type", Number)
], ActivityLog.prototype, "statusCode", void 0);
__decorate([
    Column({ name: 'entity_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], ActivityLog.prototype, "entityId", void 0);
__decorate([
    Column({ type: 'jsonb', default: () => "'{}'::jsonb" }),
    __metadata("design:type", Object)
], ActivityLog.prototype, "details", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], ActivityLog.prototype, "createdAt", void 0);
ActivityLog = __decorate([
    Entity({ name: 'activity_logs' }),
    Index('activity_logs_created_at_idx', ['createdAt'])
], ActivityLog);
export { ActivityLog };
//# sourceMappingURL=activity-log.entity.js.map