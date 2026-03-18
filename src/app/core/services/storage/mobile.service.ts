import { Injectable } from "@angular/core";
import { AppStorage } from "./app";
import { Preferences } from '@capacitor/preferences';


@Injectable({
    providedIn: 'root'
})
export class MobileStorage extends AppStorage {

  async set(key: string, value: string): Promise<void> {
    return await Preferences.set({ key, value });
  }

  override remove(key: string): Promise<void> {
    return Preferences.remove({ key });
  }

  async get(key: string) {
    const res = await Preferences.get({ key });
    return res.value;
  }
}
