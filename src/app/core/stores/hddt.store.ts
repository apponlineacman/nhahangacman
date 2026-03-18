import { ComponentStore } from '@ngrx/component-store';

import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

import { Observable, switchMap } from 'rxjs';

import { tapResponse } from '@ngrx/operators';
import { HddtService } from '../services/api/hddt.service';
import { ThongTinNNT } from '../models/response/hddt/hddt-response';
declare var $: any;

export interface HddtState {
    info: any;
    isSave: any;
    isSearch: any;
}

@Injectable({ providedIn: 'root' })
export class HddtStore extends ComponentStore<HddtState> {
    constructor(
        private router: Router,
        private hddtService: HddtService,
    ) {

        super(<HddtState><unknown>{
            info: null,
            isSearch: false
        });

    }

    readonly info$ = this.select((state) => state.info);
    readonly isSave$ = this.select((state) => state.isSave);
    readonly isSearch$ = this.select((state) => state.isSearch);

    readonly setHddtInfo = this.updater((state, info: any) => {
        return { ...state, info: info };
    });

    readonly setIsSave = this.updater((state, isSave: any) => {

        return { ...state, isSave: isSave };
    });
    
    readonly setIsSearch = this.updater((state, isSearch: any) => {

        return { ...state, isSearch: isSearch };
    });

    readonly dataHddtVm$ = this.select(
        this.info$,
        this.isSave$,
        (info: any, isSave: any) => ({
            info,
            isSave
        })
    );

    readonly getDetail = this.effect((param$: Observable<string>) => param$.pipe(
        switchMap((param) => this.hddtService.get(param).pipe(
            tapResponse((response: ThongTinNNT) => {
                if (response.mst == null) {
                    this.patchState({ info: response, isSearch: true });
                } else {
                    this.patchState({ info: response});
                }
            }, error => {
                // console.log(error);
            })
        ))
    ));

}
