import { RoleScope } from './role-scope.enum.js';
export declare const COMPANY_PERMISSIONS: Array<[string, string]>;
export declare const PLATFORM_PERMISSIONS: Array<[string, string]>;
export declare const ROLE_SEEDS: Array<{
    code: string;
    scope: RoleScope;
    displayName: string;
    isPrimaryOwner: boolean;
    permissions: string[];
}>;
