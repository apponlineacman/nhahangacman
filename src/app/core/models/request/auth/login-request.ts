export interface LoginRequest { 
    taxCode?:string,
    username?: string;
    password?: string;
}

export interface LoginReq { 
   req:LoginRequest,
   onSuccess:(errorMessage:any) => void
}