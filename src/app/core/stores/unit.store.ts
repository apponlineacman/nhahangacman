import { ComponentStore } from '@ngrx/component-store';

import { Inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';

import { lastValueFrom, Observable, switchMap, tap } from 'rxjs';

import { tapResponse } from '@ngrx/operators';
import { ApiResponse } from '../models/api-response';
import { UnitService } from '../services/api/unit.service';
import { UnitResponse } from '../models/response/unit/unit-response';
import { DonviUpdateReq } from '../models/request/donvi/create-donvi-request';
import { LoadingService } from '../services/loading.service';
import { ToastrService } from 'ngx-toastr';
declare var $: any;

export interface UnitState {
    info: any;
    currentInfoId: any;
}

@Injectable({ providedIn: 'root' })
export class UnitStore extends ComponentStore<UnitState> {
    constructor(
        private router: Router,
        private unitService: UnitService,
        private toastr: ToastrService,
        @Inject(LoadingService) private loadingService: LoadingService,
    ) {

        super(<UnitState><unknown>{
            info: null
        });

    }

    readonly info$ = this.select((state) => state.info);

    readonly setUnitInfo = this.updater((state, info: any) => {

        return { ...state, info: info };
    });

    async loadUnit() {
        const value = await lastValueFrom(this.unitService.getUnit());
        return value;
    }

    readonly dataUnitVm$ = this.select(
        this.info$,
        (info: any) => ({
            info
        })
    );

    readonly getDetailUnit = this.effect((param$: Observable<void>) => param$.pipe(
        switchMap((param) => this.unitService.getUnit().pipe(
            tapResponse((response: ApiResponse<UnitResponse>) => {
                this.patchState({ info: response.Data });
            }, error => {
                // console.log(error);
            })
        ))
    ));

    readonly updateUnit = this.effect((param$: Observable<DonviUpdateReq>) => param$.pipe(
        tap(() => this.loadingService.show()),
        switchMap((param) => this.unitService.update(param.req).pipe(
            tapResponse((response: ApiResponse<any>) => {

                const msg: any[] = [{ severity: 'success', detail: 'Cập nhật thành công' }];
                if (response.StatusCode == 200) {
                    param.onSuccess?.(msg);
                    this.patchState({ currentInfoId: response.Data?.ID });
                    this.getDetailUnit();
                    this.loadingService.hide()
                    // this.toastr.success('Cập nhật thành công');

                }
            }, (error: any) => {
                var errorMessage = "";
                if (error?.error?.Message == "Dữ liệu gửi lên không hợp lệ.") {
                    errorMessage = error?.error?.Data[0]?.Messages
                }
                const msg: any[] = [{ severity: 'error', detail: errorMessage }];
                param.onSuccess?.(msg);
                this.loadingService.hide();
                // this.toastr.error('Cập nhật thất bại');

                // console.log(error);
            })
        ))
    ));




    // readonly getProvinces = this.effect((param$: Observable<void>) => param$.pipe(
    //     switchMap((param) => this.unitService.getProvinces().pipe(
    //         tapResponse((response: any) => {
    //             console.log(response, ' response');

    //             this.patchState({ info: response.Data });
    //         }, error => {
    //             console.log(error);
    //         })
    //     ))
    // ));
}
