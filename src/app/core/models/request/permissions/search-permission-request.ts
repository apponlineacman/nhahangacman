import { QueryParam } from "../../query-param";

export interface SearchPermissionRequest extends QueryParam {
    IsGroup:boolean;
}


export interface PermissionResponse {
    ID: string;
    PERMISSIONNAME: string;
    ROUTE: string;
    DESCRIPTION: string;
    CREATED_AT: boolean;
    UPDATED_AT: string;
    CREATED_BY: string;
    UPDATED_BY: string;
    DELETED_AT: string;
}
 export interface PermissionUpdateReq {
     req: PermissionUpdate,
     onSuccess: (errorMessage: any) => void
 }
 
 export interface PermissionCreateReq {
     req: PermissionCreate,
     onSuccess: (errorMessage: any) => void
 }
export type DeletePermission = {
    permissionIds: number[],
    onSuccess?: () => void,
    onError?: (err: any) => void
};

export interface PermissionCreate {
    ID: string;
    PERMISSIONNAME: string;
    ROUTE: string;
    DESCRIPTION: string;
}

export interface PermissionUpdate {
    ID: string;
    PERMISSIONNAME: string;
    ROUTE: string;
    DESCRIPTION: string;
}
