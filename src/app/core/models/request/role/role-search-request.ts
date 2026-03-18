import { QueryParam } from "../../query-param";

export interface SearchRoleRequest extends QueryParam {
}

export type DeleteRoleEffectParams = {
    roleIds: number[],
    onSuccess?: () => void,
    onError?: (err: any) => void
};

export interface RoleCreate {
    ID?: string;
    ROLE_NAME: string;
    DESCRIPTION: string;
    VERSION?: string;
    IS_ACTIVE: boolean;
    PERMISSIONS?:any;
}

export interface RoleUpdate {
    ID: string;
    ROLE_NAME: string;
    DESCRIPTION: string;
    VERSION: string;
    IS_ACTIVE: boolean;
    PERMISSIONS?:any;
}

export interface RoleResponse {
    ID: string;
    ROLE_NAME: string;
    DESCRIPTION: string;
    VERSION: string;
    IS_ACTIVE: boolean;
    CREATED_DATE: string;
    CREATED_BY: string;
    MODIFIED_DATE: string;
    MODIFIED_BY: string;
}

export interface RoleUpdateReq {
    req: RoleUpdate,
    onSuccess: (errorMessage: any) => void
}

export interface RoleCreateReq {
    req: RoleCreate,
    onSuccess: (errorMessage: any) => void
}