import { Injectable } from "@angular/core";
import { BehaviorSubject } from "rxjs";

@Injectable({ providedIn: 'root' })
export class DropdownService {
  private activeDropdownSubject = new BehaviorSubject<string | null>(null);
  activeDropdown$ = this.activeDropdownSubject.asObservable();

  setActive(id: string | null) {
    this.activeDropdownSubject.next(id);
  }

  get currentActiveId(): string | null {
    return this.activeDropdownSubject.value;
  }
}