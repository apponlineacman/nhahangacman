import { Injectable } from '@angular/core';
import { ComponentStore } from '@ngrx/component-store';
import { CusStorageManager } from '../services/storage.service';
import { UtilManager } from '../services/features/invoice/invoice-util.service';


export interface GroupItemState {
    itemHeader: any[],
    itemGoods: any[],
    itemInfo: any[],
    itemSignature: any[],
    itemSeller: any[];
    itemBuyer: any[];
    itemFooter: any[];
    selectedHeader: Set<any>;
    isCheckedLanguage: any;

    //frame
    idActiveFrame: any;
    idActiveBg: any;
    //bg
}

@Injectable({ providedIn: 'root' })
export class GroupItemStore extends ComponentStore<GroupItemState> {
    constructor(private readonly utilManager: UtilManager) {
        super({
            itemHeader: [],
            itemGoods: [],
            itemInfo: [],
            itemSignature: [],
            itemSeller: [],
            itemBuyer: [],
            itemFooter: [],
            selectedHeader: new Set<any>(),
            isCheckedLanguage: false,
            idActiveFrame: '-1',
            idActiveBg: '-1'

        });
    }

    readonly setItemHeader = this.updater((state, itemHeader: any[]) => ({
        ...state,
        itemHeader,
    }))



    readonly setItemSeller = this.updater((state, itemSeller: any[]) => ({
        ...state,
        itemSeller,
    }));

    readonly setItemBuyer = this.updater((state, itemBuyer: any[]) => ({
        ...state,
        itemBuyer,
    }));

    readonly setItemFooter = this.updater((state, itemFooter: any[]) => ({
        ...state,
        itemFooter,
    }));

    readonly setItemSignature = this.updater((state, itemSignature: any[]) => ({
        ...state,
        itemSignature,
    }));

    readonly setItemInfo = this.updater((state, itemInfo: any[]) => ({
        ...state,
        itemInfo,
    }));

    readonly setItemGood = this.updater((state, itemGoods: any[]) => ({
        ...state,
        itemGoods,
    }));

    readonly setCheckedLanguage = this.updater((state, isCheckedLanguage: any) => ({
        ...state,
        isCheckedLanguage,
    }));

    //frame bg
    readonly setIdFrame = this.updater((state, idActiveFrame: any) => ({
        ...state,
        idActiveFrame,
    }));

    readonly setIdBg = this.updater((state, idActiveBg: any) => ({
        ...state,
        idActiveBg,
    }));

    readonly addSelectedHeader = this.updater((state, header: any) => {
        // const newSelectedHeader = new Set(state.selectedHeader);
        return {
            ...state,
            selectedHeader: header,
        };
    });

    readonly removeSelectedHeader = this.updater((state, header: any) => {
        const newSelectedHeader = new Set(state.selectedHeader);
        newSelectedHeader.delete(header);
        return {
            ...state,
            selectedHeader: newSelectedHeader,
        };
    });

    readonly itemSeller$ = this.select(state => state.itemSeller);
    readonly itemBuyer$ = this.select(state => state.itemBuyer);
    readonly itemFooter$ = this.select(state => state.itemFooter);
    readonly itemHeader$ = this.select(state => state.itemHeader);
    readonly itemGoods$ = this.select(state => state.itemGoods);
    readonly itemInfo$ = this.select(state => state.itemInfo);
    readonly itemSign$ = this.select(state => state.itemSignature);
    readonly isCheckedLanguage$ = this.select(state => state.isCheckedLanguage);

    //frame bg
    readonly idFrame$ = this.select(state => state.idActiveFrame);
    readonly idBg$ = this.select(state => state.idActiveBg);



    readonly selectedHeader$ = this.select(state => state.selectedHeader);
    readonly groupItems$ = this.select(
        this.itemSeller$,
        this.itemBuyer$,
        this.selectedHeader$,
        this.itemFooter$,
        this.itemHeader$,
        this.itemGoods$,
        this.itemInfo$,
        this.itemSign$,
        this.isCheckedLanguage$,
        this.idFrame$,
        this.idBg$,
        (itemSeller, itemBuyer, selectedHeader, itemFooter, itemHeader, itemGoods, itemInfo, itemSign, isCheckedLanguage, idFrame, idBg) => ({ itemSeller, itemBuyer, selectedHeader, itemFooter, itemHeader, itemGoods, itemInfo, itemSign, isCheckedLanguage, idFrame, idBg }));

    public setInitializeState(): void {
        //là có config 
        let data;
        data = JSON.parse(CusStorageManager.getFromSessionStorage(this.utilManager.getInvoiceId() + "-grouped-storage")!)
        if (data) {
            this.setItemSeller(data['sellerInvoice'] || []);
            this.setItemFooter(data['footerInvoice'] || []);
            this.setItemHeader(data['headerInvoice'] || []);
            this.setItemGood(data['goodsInvoice'] || []);
            this.setItemInfo(data['infoPayment'] || []);
            this.setItemSignature(data['signatureInvoice'] || []);

            // this.setItemSeller(base);
            this.setItemBuyer(data['buyerInvoice'] || []);

        }
    }
}
