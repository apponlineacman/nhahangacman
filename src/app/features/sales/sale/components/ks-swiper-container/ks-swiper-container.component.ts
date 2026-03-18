// import { CurrencyPipe, NgFor } from '@angular/common';
// import { AfterViewInit, Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, HostListener, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
// import { SwiperOptions } from 'swiper/types';
// import Swiper from 'swiper/core';
// import { Navigation } from 'swiper/modules'; // Import Swiper modules
// import { SwiperStore } from 'app/core/stores/swiper.store';
// import { SearchProductRequest } from 'app/core/models/request/sale/search-product-request';
// import { CreateOrderStore } from 'app/core/stores/create-order.store';
// import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';

// @UntilDestroy()
// @Component({
//   selector: 'app-ks-swiper-container',
//   schemas: [CUSTOM_ELEMENTS_SCHEMA], // Allow swiper-container and swiper-slide
//   imports: [NgFor,CurrencyPipe],
//   templateUrl: './ks-swiper-container.component.html',
//   styleUrl: './ks-swiper-container.component.css'
// })
// export class KsSwiperContainerComponent implements OnInit, AfterViewInit {
//   @ViewChild('swiperContainer') swiperContainer!: any;
//   @ViewChildren('swiperSlide') swiperSlides!: QueryList<ElementRef>;

//   currentSize: any = 0;
//   items = [
//     // { title: 'Tiêu đề ảnh 1', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 2', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 3', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 4', image: 'url', count: 0 },

//     // { title: 'Tiêu đề ảnh 5', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 6', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 7', image: 'url', count: 0 },

//     // { title: 'Tiêu đề ảnh 8', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 9', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 10', image: 'url', count: 0 },

//     // { title: 'Tiêu đề ảnh 11', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 12', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 13', image: 'url', count: 0 },

//     // { title: 'Tiêu đề ảnh 14', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 15', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 16', image: 'url', count: 0 },

//     // { title: 'Tiêu đề ảnh 17', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 18', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 19', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 20', image: 'url', count: 0 },

//     // { title: 'Tiêu đề ảnh 21', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 22', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 23', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 24', image: 'url', count: 0 },

//     // { title: 'Tiêu đề ảnh 25', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 11', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 12', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 13', image: 'url', count: 0 },

//     // { title: 'Tiêu đề ảnh 14', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 15', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 16', image: 'url', count: 0 },

//     // { title: 'Tiêu đề ảnh 17', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 18', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 19', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 20', image: 'url', count: 0 },

//     // { title: 'Tiêu đề ảnh 21', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 22', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 23', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 24', image: 'url', count: 0 },

//     // { title: 'Tiêu đề ảnh 25', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 11', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 12', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 13', image: 'url', count: 0 },

//     // { title: 'Tiêu đề ảnh 14', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 15', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 16', image: 'url', count: 0 },

//     // { title: 'Tiêu đề ảnh 17', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 18', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 19', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 20', image: 'url', count: 0 },

//     // { title: 'Tiêu đề ảnh 21', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 22', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 23', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 24', image: 'url', count: 0 },

//     // { title: 'Tiêu đề ảnh 25', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 11', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 12', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 13', image: 'url', count: 0 },

//     // { title: 'Tiêu đề ảnh 14', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 15', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 16', image: 'url', count: 0 },

//     // { title: 'Tiêu đề ảnh 17', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 18', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 19', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 20', image: 'url', count: 0 },

//     // { title: 'Tiêu đề ảnh 21', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 22', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 23', image: 'url', count: 0 },
//     // { title: 'Tiêu đề ảnh 24', image: 'url', count: 0 },

//     // { title: 'Tiêu đề ảnh 25', image: 'url', count: 0 },

//   ];
//   chunkedItems = this.groupIntoChunks(this.items, 4);
//   swiper!: Swiper;


//   constructor(private swiperStore: SwiperStore, private createOrderStore: CreateOrderStore) {
//     this.getProducts();
//   }

//   ngOnInit() {

//   }

//   getProducts() {
//     const request: SearchProductRequest = {
//       Keyword: "",
//       PageNumber: 1,
//       PageSize: 1000,
//       Status: "",
//       SortBy: "",
//       SortDir: "",
//       categoryId: "",
//       fromPrice: "",
//       toPrice: ""
//     };
//     this.createOrderStore.getAllProducts(request);

//     this.createOrderStore.getAllProducts$.pipe(untilDestroyed(this)).subscribe(item => {
//       this.items = item;
//       this.chunkedItems = this.groupIntoChunks(this.items, 4);

//       setTimeout(() => {
//         requestAnimationFrame(() => {
//           this.destroySwiper();
//           this.initSwiper();
//         });
//       }, 0);
//     })

//   }

//   selectProductToTab(item: any) {
//     this.createOrderStore.selectProductToTab(item);
//     // this.createOrderStore.resetSearchFieldProduct({ type: 'product', isRemoveKeyWord: false });
//     this.createOrderStore.getCurrentCart();
//   }

//   groupIntoChunks(arr: any[], chunkSize: number): any[][] {
//     const result = [];
//     for (let i = 0; i < arr.length; i += chunkSize) {
//       result.push(arr.slice(i, i + chunkSize));
//     }
//     return result;
//   }

//   @HostListener('window:resize')
//   onResize() {
//     const itemPerSlides = this.getSlidesPerViewByHeight();
//     if (itemPerSlides != this.currentSize) {
//       this.swiperStore.setCurrentIndex(1);

//       this.chunkedItems = this.groupIntoChunks(this.items, itemPerSlides);
//       this.currentSize = itemPerSlides;

//       setTimeout(() => {
//         this.destroySwiper();
//         this.initSwiper();
//       }, 0);

//     }
//   }


//   getSlidesPerViewByHeight() {
//     const h = window.innerHeight;
//     if (h < 500) return 2;
//     return 4;
//   }

//   ngOnDestroy() {
//     this.destroySwiper();
//   }

//   destroySwiper() {
//     if (this.swiper) {
//       this.swiper.off('slideChange', this.slideChangeHandler);
//       this.swiper.destroy(true, true);
//     }
//   }

//   ngAfterViewInit() {
//     // this.initSwiper();
//   }


//   initSwiper() {
//     const swiperParams: SwiperOptions = {
//       modules: [Navigation],
//       slidesPerView: 3,
//       spaceBetween: 0,
//       slidesPerGroup: 3,
//       loop: false,
//       breakpoints: {
//         640: {
//           slidesPerView: 2,
//           spaceBetween: 0,
//         },
//         768: {
//           slidesPerView: 3,
//           spaceBetween: 0,
//         },
//         // when window width is >= 1024px
//         1024: {
//           slidesPerView: 3,
//           spaceBetween: 0,
//         },
//       },
//     };

//     this.swiper = new Swiper('.swiper', swiperParams);

//     const slidesPerView = this.swiper.slidesPerViewDynamic();
//     const totalSlides = this.swiper.slides.length;

//     const totalPages = Math.floor(totalSlides / slidesPerView);
//     this.swiperStore.setTotalPages(totalPages);

//     const nextBtn = document.querySelector('.next-button');
//     const prevBtn = document.querySelector('.prev-button');

//     nextBtn?.removeEventListener('click', this.onNextClick);
//     prevBtn?.removeEventListener('click', this.onPrevClick);

//     nextBtn?.addEventListener('click', this.onNextClick);
//     prevBtn?.addEventListener('click', this.onPrevClick);

//     this.swiper.on('slideChange', this.slideChangeHandler);
//   }

//   private onNextClick = () => {
//     this.swiper?.slideNext();
//   };

//   private onPrevClick = () => {
//     this.swiper?.slidePrev();
//   };

//   private slideChangeHandler = () => {
//     this.swiperStore.setCurrentIndex(1);

//     const realIndex = this.swiper.realIndex;
//     const slidesPerView = this.swiper.slidesPerViewDynamic();

//     const currentPage = Math.floor(realIndex / slidesPerView) + 1;
//     this.swiperStore.setCurrentIndex(currentPage);
//   };

//   showPopUp() {

//   }
// }
