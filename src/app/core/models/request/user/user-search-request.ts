import { QueryParam } from "../../query-param";

export interface SearchUserRequest extends QueryParam {
   Type?: string;
}

export interface CreateUserRequest {
   FULLNAME:string;
   USERNAME: string;
   PASSWORD:string;
   QUYEN?:number;
   TK_DTHU:string;
   PARENT:number;
   EMAIL:string;
   DIEN_THOAI:string;
   Roles:any;
}

export interface UpdateUserRequest {
   ID:string;
   FULLNAME:string;
   USERNAME: string;
   PASSWORD:string;
   QUYEN:number;
   TK_DTHU:string;
   PARENT:number;
   EMAIL:string;
   DIEN_THOAI:string;
   Roles:any;
}

export interface CreateUserReq {
   req: CreateUserRequest,
   onSuccess: (errorMessage: any) => void
}

export interface UpdateUserReq {
   req: UpdateUserRequest,
   onSuccess: (errorMessage: any) => void
}

export type DeleteUserReq = {
   userIds: number[],
   onSuccess?: () => void,
   onError?: (err: any) => void
};
