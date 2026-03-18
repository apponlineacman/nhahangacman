import { HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AbstractControl, FormGroup, FormArray, FormControl } from '@angular/forms';
import { AuthService } from './api/auth.service';

@Injectable({
  providedIn: 'root'
})
export class UtilService {

  constructor(private authService: AuthService) {

  }

  public getAuthHeaders() {
    const token = this.authService.getToken();
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });

    return headers.set('Authorization', `Bearer ${token}`);
  }

  public isNullOrEmpty(str: string): boolean {
    return typeof str === 'undefined' || str === null || str.length === 0;
  }

  static convertUrlToBase64(imageUrl: any) {
    if (!imageUrl) {
      return Promise.reject(new Error('Please enter a valid URL!'));
    }

    return fetch(imageUrl)
      .then((response) => {
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        return response.blob(); // Convert to a blob
      })
      .then((blob) => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = function (e) {
            resolve(e.target?.result);
          };
          reader.onerror = function () {
            reject(new Error('Failed to read the blob as Base64.'));
          };
          reader.readAsDataURL(blob); // Read the blob as a Data URL
        });
      });
  }

  public validateAllFields(formGroup: FormGroup) {
    Object.keys(formGroup.controls).forEach(field => {
      const control = formGroup.get(field);
      if (control instanceof FormArray) {
        control.markAsTouched();
      }
      if (control instanceof FormControl) {
        control.markAsTouched({
          onlySelf: true
        });
      } else if (control instanceof FormGroup) {
        this.validateAllFields(control);
      }
    });
  }

  public removeSpaces(control: AbstractControl) {
    if (control && control.value && control.value.indexOf(' ') > -1) {
      control.setValue(control.value.replace(/\s/g, ''));
    }
    return null;
  }

  public formatAmount(str: string, thousandSeparator = ',', decimalPoint = '.') {
    if (!str) { return ''; }
    const value = str.toString().replace(new RegExp(thousandSeparator, 'g'), '');
    const parts = value.split(decimalPoint);
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, thousandSeparator);
    if (parts[1]) {
      parts[1] = parts[1].length > 2 ? parts[1].slice(0, 2) : parts[1];
    }
    return parts.join(decimalPoint);
  }

  public padNumber(n: number) {
    return `0${n}`.slice(-2);
  }

  public formatDate(date: Date): string {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();

    return `${day}-${month}-${year}`;
  }

  formatType(type: number): string {
    switch (type) {
      case 0:
        return 'Chờ duyệt';
      case 1:
        return 'Duyệt';
      case 2:
        return 'Không duyệt';
      default:
        return 'Không xác định';
    }
  }

  public formatCurrency(amount: number): string {
    const formatter = new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      minimumFractionDigits: 0
    })

    return formatter.format(amount)
  }

  public formatStatus(status: 0 | 1) {
    return status ? 'Hoạt động' : 'Không hoạt động'
  }

  public formatGender(gender: 0 | 1) {
    return gender ? 'Nam' : 'Nữ'
  }

  public formatStaffStatus(active: boolean) {
    return active ? 'Đang hoạt động' : 'Không hoạt động'
  }

  equalObject(obj1: any, obj2: any): boolean {
    if (obj1 === obj2) {
      return true;
    }

    if (obj1 == null || typeof obj1 !== 'object' ||
      obj2 == null || typeof obj2 !== 'object') {
      return false;
    }

    // Lấy danh sách các keys chung của cả hai đối tượng
    const keys1 = Object.keys(obj1);
    const keys2 = Object.keys(obj2);
    const commonKeys = keys1.filter(key => keys2.includes(key));

    // So sánh giá trị của từng key chung
    for (const key of commonKeys) {
      if (!this.equalObject(obj1[key], obj2[key])) {
        return false;
      }
    }

    return true;
  }

  public formatDate2(date: Date | string): string {
    if (date instanceof Date) {
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    } else if (typeof date === 'string' && /^\d{2}\/\d{2}\/\d{4}$/.test(date)) {
      return date; // Nếu input đã là dạng 'dd/mm/yyyy' thì trả về luôn
    } else {
      throw new Error('Invalid input format. Input must be a Date object or a string in the format "dd/mm/yyyy".');
    }
  }

  public parseNumber(data: string): number {
    return Number(data)
  }

  docSoThanhChu(so: number): string {
    if (isNaN(so)) return "Không hợp lệ";

    const chuSo: string[] = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
    const donVi: string[] = ['', 'nghìn', 'triệu', 'tỷ', 'nghìn tỷ', 'triệu tỷ', 'tỷ tỷ'];

    function docBaSo(baSo: number): string {
      let tram = Math.floor(baSo / 100);
      let chuc = Math.floor((baSo % 100) / 10);
      let donViSo = baSo % 10;
      let ketQua = "";

      if (tram > 0) {
        ketQua += chuSo[tram] + " trăm";
        if (chuc === 0 && donViSo > 0) ketQua += " lẻ";
      }

      if (chuc > 0) {
        if (chuc === 1) ketQua += " mười";
        else ketQua += " " + chuSo[chuc] + " mươi";
      }

      if (donViSo > 0) {
        if (chuc > 0) {
          if (donViSo === 1) ketQua += " mốt";
          else if (donViSo === 5) ketQua += " lăm";
          else ketQua += " " + chuSo[donViSo];
        } else {
          ketQua += " " + chuSo[donViSo];
        }
      }

      return ketQua.trim();
    }

    if (so === 0) return "Không";

    let ketQua = "";
    let i = 0;

    while (so > 0) {
      const baSo = so % 1000;
      if (baSo !== 0) {
        const doc = docBaSo(baSo);
        ketQua = doc + (donVi[i] ? " " + donVi[i] : "") + (ketQua ? " " + ketQua : "");
      }
      so = Math.floor(so / 1000);
      i++;
    }

    // Viết hoa chữ cái đầu
    return ketQua.trim().replace(/^./, c => c.toUpperCase());
  }
}