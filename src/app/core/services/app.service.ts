import { Injectable } from "@angular/core";
import { AuthStore } from "../stores/auth.store";
import { CreateOrderStore } from "../stores/create-order.store";
import { getMst } from "@shared/utils/utils";

//service này phục vụ cho việc load các tiện ích config chung khi khởi tạp app nhé
@Injectable({ providedIn: 'root' })
export class AppInitializerService {
    constructor(
        private authStore: AuthStore,
        private createOrderStore: CreateOrderStore
    ) { }

    initializeApp(): void {
        this.authStore.mst$.subscribe(item => {
            var mst = getMst();
            if (mst != item) {
                this.createOrderStore.initialData();
                this.createOrderStore.getCartsList();
                this.createOrderStore.getCurrentCart();
                this.authStore.setMst(mst);
            }
        })
    }
}
