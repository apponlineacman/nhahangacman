import { ComponentStore } from '@ngrx/component-store';

import { Injectable } from '@angular/core';
import { Router } from '@angular/router';


import { ProductService } from '../services/api/product.service';
import { AuthService } from '../services/api/auth.service';
declare var $: any;

export interface SwiperState {
    currentIndex: any;
    totalPages: any;
}

@Injectable({ providedIn: 'root' })
export class SwiperStore extends ComponentStore<SwiperState> {
    constructor(
        private router: Router,
        private productService: ProductService,
        private authService: AuthService,
    ) {

        super(<SwiperState><unknown>{
            currentIndex: 1,
            totalPages: 0,
        });

    }

    readonly currentIndex$ = this.select((state) => state.currentIndex);
    readonly totalPages$ = this.select((state) => state.totalPages);


    readonly setCurrentIndex = this.updater((state, index:any) => {

        return { ...state, currentIndex: index };
    });

    readonly setTotalPages = this.updater((state, totalPages:any) => {

        return { ...state, totalPages: totalPages };
    });

    readonly dataSwiperVm$ = this.select(
        this.currentIndex$,
        this.totalPages$,
        (currentIndex: any, totalPages: any) => ({
            currentIndex,
            totalPages,
        })
    );
}
