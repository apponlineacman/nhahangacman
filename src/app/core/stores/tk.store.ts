import { ComponentStore } from '@ngrx/component-store';

import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

import { filter, Observable, switchMap } from 'rxjs';

import { tapResponse } from '@ngrx/operators';
import { ApiResponse } from '../models/api-response';
import { TKService } from '../services/api/tk.service';
import { SearchTkRequest } from '../models/request/tk/tk-search-request';
declare var $: any;

export interface TKState {
    data: any;
    tks:any;
}

@Injectable({ providedIn: 'root' })
export class TKStore extends ComponentStore<TKState> {
    constructor(
        private router: Router,
        private tkService: TKService,
    ) {

        super(<TKState><unknown>{
            data: null,
            tks:null
        });

    }

    readonly data$ = this.select((state) => state.data);
    readonly tks$ = this.select((state) => state.tks);

    readonly setData = this.updater((state, data: any) => {

        return { ...state, data: data };
    });


    readonly dataStoreVm$ = this.select(
        this.data$,
        this.tks$,
        (data: any, tks:any) => ({
            data,
            tks
        })
    );

    readonly getFinanceYears = this.effect((param$: Observable<void>) => param$.pipe(
        filter(() => !this.state().data || this.state().data.length <= 0),
        switchMap((param) => this.tkService.getYears().pipe(
            tapResponse((response: ApiResponse<any>) => {
                this.patchState({ data: response.Data });
            }, error => {
                // console.log(error);
            })
        ))
    ));

    readonly getTks = this.effect((param$: Observable<SearchTkRequest>) => param$.pipe(
        switchMap((param) => this.tkService.getTks(param).pipe(
            tapResponse((response: ApiResponse<any>) => {
                
                this.patchState({ tks: response.Data.Data });
            }, error => {
                // console.log(error);
            })
        ))
    ));

}
