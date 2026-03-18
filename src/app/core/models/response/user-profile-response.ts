import { ApiResponse } from "../api-response";

 interface UserToken {
  /** Token được tạo ra theo GUID hoặc JWT */
  Token: string;

  /** Thời gian hết hạn tính theo phút */
  Expire_Time_Minute: number;

  /** Môi trường: Web, Mobile, ... */
  Enviroment_Type: string;
}

export interface UserProfileResponse {
  /** Thông tin token */
  Token: UserToken;

  /** Mã người dùng */
  User_ID: string;

  UserName: string;
  Name: string;
  Email: string;

  Password: string;

  /** Ngôn ngữ người dùng sử dụng */
  Language: string;

  /** Các vai trò của người dùng */
  ListRole: string;

  /** Danh sách chức năng người dùng được cấp quyền */
  ListFeature: number[];

  IsExpiredLicense:boolean;
  NGAY_HH:string;
  SO_HD:string;
  NGAY_BD:string;
}

export interface UserResponse extends ApiResponse<UserProfileResponse> {

}