import { DestroyRef, inject, Inject } from "@angular/core";
import { PrimengConfig } from "../../primeng.config";
import { AuthService } from "app/core/services/api/auth.service";
import { CusStorageManager } from "app/core/services/storage.service";
import { expr } from "jquery";
// import { Filesystem, Directory } from '@capacitor/filesystem';

/**
 * Sinh tên biến CSS theo hệ thống PrimeNG preset + prefix động
 */
export function token(group: string, name: string): string {
  return `--${PrimengConfig.prefix}-${group}-${name}`;
}

// Hàm format từng object thành dòng object literal
export function formatObject(obj: any) {
  const entries = Object.entries(obj).map(([key, value]) => {
    if (typeof value === 'string') {
      return `${key}: '${value}'`;
    }
    return `${key}: ${value}`;
  });
  return `{ ${entries.join(', ')} }`;
}



export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}
export function formatDateddmmyyy(date: any): string {
  if (typeof date === "string") {
    return date;
  }

  const d = date.getDate().toString().padStart(2, '0');
  const m = (date.getMonth() + 1).toString().padStart(2, '0'); // tháng +1
  const y = date.getFullYear();

  return `${d}/${m}/${y}`;
}
export function formatDateYYYYmmDD(date: any, type?: string) {
  if (type == 'dd-MM-yyyy') {
    return String(date.getDate()).padStart(2, '0')
      + '/' + String(date.getMonth() + 1).padStart(2, '0')
      + '/' + date.getFullYear()
  } else {
    return date?.getFullYear() + '/' +
      String(date?.getMonth() + 1).padStart(2, '0') + '/' +
      String(date?.getDate()).padStart(2, '0');
  }
}

export function getMst() {
  const mst = localStorage.getItem('mst');

  if (mst != "" && mst != undefined && mst != null) {
    return mst;
  }
  return null;
}

export function getKeyStorage() {
  const mst = localStorage.getItem('mst');

  if (mst != "" && mst != undefined && mst != null) {
    const object = {
      sale_ActiveId: mst + "-" + "sale_activeId",
      saleTabs: mst + "-" + "sale_tabs",
      mauHd: mst + "-" + "mauHd",
      kyHieuHd: mst + "-" + "kyHieuHd",
      grdSales: mst + "-" + "grdSales",
      grdCustomers: mst + "-" + "grdCustomers",
      grdProducts: mst + "-" + "grdProducts",
      grdUsers: mst + "-" + "grdUsers",
      grdRoles: mst + "-" + "grdRoles"
    }
    return object;
  }
  return null;
}

export function formatNumberInChart(value: number): string {
  if (value >= 1000000000) {
    return (value / 1000000000).toFixed(1) + 'tỷ';
  } else if (value >= 1000000) {
    return (value / 1000000).toFixed(0) + 'tr';
  }
  return value.toLocaleString('vi-VN');
}

export function formatNumberInChartShow(value: number): string {
  if (value >= 1000000) {
    const trieu = Math.floor(value / 1000000); // phần triệu
    const tramNgan = Math.floor((value % 1000000) / 100000); // phần trăm nghìn
    return tramNgan > 0 ? `${trieu}tr${tramNgan * 100}` : `${trieu}tr`;
  }

  return value.toLocaleString('vi-VN');
  // return value.toLocaleString('en-EN');
}


export var destroy = Inject(DestroyRef);

export function focusNext(event: any) {
  event.preventDefault();
  const inputs = Array.from(document.querySelectorAll<HTMLInputElement>(
    'input, textarea, select, [tabindex]:not([tabindex="-1"]),button'
  ));

  const index = inputs.indexOf(event.target as HTMLInputElement);

  if (index > -1 && index + 1 < inputs.length) {
    inputs[index + 1].focus();
  }
}

export function generateYears(data: any) {
  const items = [];
  if (data?.length > 0) {
    for (let i = 0; i < data.length; i++) {
      const item = { id: i, name: `${data[i]}`, value: data[i] }
      items.push(item);
    }
  }
  return items;
}

export function getDefaultYear(years: any, currentYear: any) {
  var date = new Date();
  return years.find((item: any) => item.value == currentYear?.Nam_tc);
}

export function openPdf(base64: string) {
  const byteCharacters = atob(base64);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: 'application/pdf' });
  const blobUrl = URL.createObjectURL(blob);
  window.open(blobUrl);
}
//server xử lý rùi
export function handleData(data: any) {

  //duyệt qua từng phần tử trong mảng data
  //rồi ta kiểm tra route xem các route mà trùng api/v1/bill giống nhau thi ta tạo 1 object vói key là bill và thêm api đó vào mảng children của nó á
  //nếu không trung ta tạo 1 object mới với key là tên api  và thêm nó vào mảng kết quả của object đó 
  if (data != null || data != undefined) {
    const grouped = Object.values(
      data.reduce((acc: any, item: any) => {
        const parts = item?.ROUTE?.split("/");
        const isCreateOrder = item?.ROUTE;

        if (isCreateOrder == 'api/v1/order/create') {
          const key = getNameFromRoute('api/v1/order/create');

          if (!acc[key]) {
            acc[key] = { key, children: [] };
          }

          acc[key].children.push(item);

          return acc;
        } else
          if (parts?.length > 0) {
            const key = getNameFromRoute(parts[2]);

            if (!acc[key]) {
              acc[key] = { key, children: [] };
            }

            acc[key].children.push(item);
            return acc;
          }
      }, {} as Record<string, any>)
    );

    return grouped;
  }
  return;
}
function getNameFromRoute(route: string) {
  switch (route) {
    case 'bill':
    case 'bill-template':
      return 'Tạo mẫu in';
    case 'product':
    case 'category':
      return 'Hàng hóa, dịch vụ';
    case 'role':
      return 'Vai trò';
    case 'permission':
      return 'Quyền';
    case 'customer':
      return 'Khách hàng';
    case 'user':
      return 'Quản lý users';
    case 'staff':
      return 'Nhân viên';
    case 'order':
      return 'Quản lý hóa đơn';
    case 'donvi':
      return 'Đơn vị sử dụng';
    case 'dashboard':
      return 'Tổng quan';
    case 'api/v1/order/create':
      return 'Tạo đơn hàng';
    default:
      return route;
  }


}
//end
export function checkScreenSize() {
  return window.innerWidth <= 768;
}

export function loadColumnsToStorage(grade: any, defaultColumns: any[], isSort: boolean = false): any[] {
  const key = String(grade);
  const raw = CusStorageManager.getFromLocalStorage(key);

  if (!raw) {
    CusStorageManager.saveToLocalStorage(key, defaultColumns);
    return defaultColumns;
  }

  try {
    const savedCols = JSON.parse(raw) as any[];

    // Các field mà user được phép ghi đè
    const allowOverride = ["isShow"];
    // => title, className, type, field... user KHÔNG được override
    //default cs 5 mà storage cs 6 kq = 5

    const mapDefault = new Map(defaultColumns.map(c => [c.field, c]));

    const merged: any[] = [];

    for (const saved of savedCols) {
      const def = mapDefault.get(saved.field);
      const isInArray = merged.find(item => item.field == def.field);
      if (!def || isInArray) {
        continue
      };

      // Tạo saved cleaned chỉ giữ field user được phép chỉnh
      const cleanedSaved: any = {};
      for (const key of allowOverride) {
        if (saved.hasOwnProperty(key)) {
          cleanedSaved[key] = saved[key];
        }
      }

      merged.push({
        ...def,          // default luôn ưu tiên
        ...cleanedSaved  // chỉ merge những gì user được phép
      });
    }

    // Append cột mới trong default chưa có trong storage
    const savedFields = new Set(savedCols.map(s => s.field));
    for (const def of defaultColumns) {
      if (!savedFields.has(def.field)) merged.push(def);
    }

    if (isSort) {
      merged.sort((a, b) => {
        if (a.id === 0) return -1;
        if (b.id === 0) return 1;
        return 0;
      });
    }

    CusStorageManager.saveToLocalStorage(key, merged);
    return merged;

  } catch (e) {
    CusStorageManager.removeFromLocalStorage(key);
    CusStorageManager.saveToLocalStorage(key, defaultColumns);
    return defaultColumns;
  }
}

export function removeSpecialChars(str: any) {
  if (str != "" && str != undefined && str != null) {
    return str.replace(/[^0-9a-zA-ZÀ-ỹ\s]/g, "");
  }
  return "";
}
export function uuidv4() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}
export function removeBeforeZero(soHd: any) {
  return soHd?.toString().replace(/^0+/, '');
}

export async function downloadPdf(base64:any) {
  
  // await Filesystem.writeFile({
  //   path: 'hoadon.pdf',
  //   data: base64,
  //   directory: Directory.Documents
  // });
  
}



export const timeToLiveCache = 10 * 1000;
export const timeToInterval = 3 * 1000;
export const maxItemPerInvoice = 500;
export const maxOrder = 50;
export const notiTime = 1600;
export const maxTimeToRemoveSigning = 2500;

export const timeOutSlTon = 700;