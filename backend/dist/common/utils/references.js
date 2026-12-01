import { randomUUID } from 'node:crypto';
export function createReference(prefix) {
    const date = new Date().toISOString().slice(0, 10).replaceAll('-', '');
    return `${prefix}-${date}-${randomUUID().slice(0, 8).toUpperCase()}`;
}
//# sourceMappingURL=references.js.map