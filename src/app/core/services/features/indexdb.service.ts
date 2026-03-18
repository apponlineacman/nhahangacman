import { Injectable } from '@angular/core';
import Dexie, { Table } from 'dexie';

export interface CacheItem {
  id?: number;        // khóa chính (auto-increment)
  key: string;        // key ví dụ: "products_page_1"
  data: any;          // dữ liệu lưu trữ
  timestamp: number;  // thời gian lưu, dùng để cache TTL
}

@Injectable({
  providedIn: 'root'
})
export class IndexedDbService extends Dexie {
  cache!: Table<CacheItem, number>;

  constructor() {
    super('orderCacheDB');

    // Khai báo bảng
    this.version(1).stores({
      cache: '++id, key, timestamp'
    });

    this.cache = this.table('cache');
  }


  async setCache(key: string, data: any): Promise<void> {
    const timestamp = Date.now();

    // Nếu key tồn tại → update
    const existing = await this.cache.where('key').equals(key).first();

    if (existing) {
      await this.cache.update(existing.id!, { data, timestamp });
    } else {
      await this.cache.add({ key, data, timestamp });
    }
  }


  async getCache(key: string): Promise<any | null> {
    const row = await this.cache.where('key').equals(key).first();
    return row ? row.data : null;
  }

  // ✅ Lấy có TTL (time-to-live)
  async getCacheWithTTL(key: string, ttlMs: number): Promise<any | null> {
    const row = await this.cache.where('key').equals(key).first();

    if (!row) return null;

    const now = Date.now();
    if (now - row.timestamp > ttlMs) {
      // Hết hạn → xóa
      await this.deleteCache(row.key!);
      return null;
    }

    return row.data;
  }

  async deleteCache(key: string): Promise<void> {
    const row = await this.cache.where('key').equals(key).first();

    if (row) await this.cache.delete(row.id!);
  }


  async clearAll(): Promise<void> {
    await this.cache.clear();
  }

static async resetDB() {
    const db = new IndexedDbService();
    await db.close();
    await db.delete();
    console.log('orderCacheDB đã được reset ✅');
  }
}
