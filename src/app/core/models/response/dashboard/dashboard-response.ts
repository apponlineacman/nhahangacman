// export interface CountSaleResponse {
//   Total1Value: number;
//   Total2Value: number;
//   Total3Value: number;
//   Total: number;
//   PageSize: number;
//   Timestamp: string;
// }

export interface CountSaleResponse {
  TongDThuTheoNgay: number;
  TongDthuTheoThang: number;
  TongDthuTheoTuan: number;

  TongCongNoTheoNgay: number;
  TongCongNoTheoThang: number;
  TongCongNoTheoTuan: number;


  TongTienMatTheoNgay: number;
  TongTienMatTheoThang: number;
  TongTienMatTheoTuan: number;


  TongNganHangTheoNgay: number;
  TongNganHangTheoThang: number;
  TongNganHangTheoTuan: number;

  TongSoHoaDonTheoNgay: number;
  TongSoHoaDonTheoThang: number;
  TongSoHoaDonTheoTuan: number;

  TongGiamGiaTheoNgay: number;
  TongGiamGiaTheoThang: number;
  TongGiamGiaTheoTuan: number;

  TongThueTheoNgay: number;
  TongThueTheoThang: number;
  TongThueTheoTuan: number;

  Timestamp: Date; // hoặc string nếu là ISO string
}