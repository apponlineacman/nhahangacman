import { Injectable } from '@angular/core';
import { ComponentStore } from '@ngrx/component-store';
import { MenuItem } from '../../shared/components/layout/sidebar/components/menuitem';
import { getMst } from '@shared/utils/utils';
import { CusStorageManager } from '../services/storage.service';
import { AuthService } from '../services/api/auth.service';

export interface LayoutState {
    loading: boolean;
    isInactiveMenuDesktop: boolean;
    isActiveMenuMobile: boolean;
    menuClick: boolean;
    menu: MenuItem[];
    isHoverSidebar: boolean;

    isShowPopUp?: boolean;
}

@Injectable({ providedIn: 'root' })
export class LayoutStore extends ComponentStore<LayoutState> {

    constructor(private authService: AuthService) {
        super(<LayoutState>{
            loading: false,
            isInactiveMenuDesktop: false,
            isActiveMenuMobile: false,
            menuClick: false,
            menu: [],
            masterDataList: [],
            isHoverSidebar: false,
            isShowPopUp: false
        });
        this.initLayoutVariables();
    }

    readonly isActiveMenuMobile$ = this.select((state) => state.isActiveMenuMobile);
    readonly isInactiveMenuDesktop$ = this.select((state) => state.isInactiveMenuDesktop);
    readonly isHoverSideBar$ = this.select((state) => state.isHoverSidebar);
    readonly isShowPopUp$ = this.select((state) => state.isShowPopUp);


    readonly menu$ = this.select((state) => state.menu);
    readonly layoutVm$ = this.select(this.isActiveMenuMobile$, this.isInactiveMenuDesktop$, this.menu$, this.isHoverSideBar$, this.isShowPopUp$, (isActiveMenuMobile, isInactiveMenuDesktop, menu, isHoverSidebar, isShowPopUp) => ({ isActiveMenuMobile, isInactiveMenuDesktop, menu, isHoverSidebar, isShowPopUp }));

    readonly loadMenu = this.updater((state) => ({
        ...state,
        menu: [

            {
                id: '1',
                title: '',
                isShow: this.authService.hasPermissions(["/dashboard"]),
                icon: 'pi pi-chart-bar',
                isDropDown: false,
                childrenLi: [
                    {
                        id: '1.1',
                        title: 'Tổng quan',
                        childrenLi: [],
                        isShow: this.authService.hasPermission('/dashboard'),
                        icon: 'pi pi-chart-bar',
                        route: '/dashboard',
                        isDropDown: false
                    },
                ]
            },

            {
                id: '2',
                title: 'Bán hàng',
                isShow: this.authService.hasPermissions(["/sale/create", "/sale"]),
                icon: 'pi pi-receipt',
                isDropDown: false,
                childrenLi: [
                    {
                        id: '2.1',
                        title: 'Tạo đơn hàng',
                        icon: 'pi pi-plus-circle',
                        route: '/order-test',
                        isDropDown: false,
                        isShow: this.authService.hasPermission("/sale/create"),
                        childrenLi: [

                        ]
                    },
                    {
                        id: '2.2',
                        title: 'Quản lý hóa đơn',
                        icon: 'bi bi-receipt',
                        // svgIcon:`<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"><path d="M108.757 4.557H37.776a.37.37 0 0 0-.086.02 1.726 1.726 0 0 0-1.151.493L18.005 23.6a1.728 1.728 0 0 0-.491 1.146.354.354 0 0 0-.021.091v96.852a1.75 1.75 0 0 0 1.75 1.75h89.514a1.75 1.75 0 0 0 1.75-1.75V6.307a1.75 1.75 0 0 0-1.75-1.75zm-72.731 5.975v12.559H23.468zm70.981 109.411H20.993V26.591h16.783a1.75 1.75 0 0 0 1.75-1.75V8.057h67.481z"/><path d="M93.7 76.462H51.374a1.75 1.75 0 0 0 0 3.5H93.7a1.75 1.75 0 0 0 0-3.5zM93.7 90.673H51.374a1.75 1.75 0 1 0 0 3.5H93.7a1.75 1.75 0 0 0 0-3.5zM93.7 104.885H51.374a1.75 1.75 0 0 0 0 3.5H93.7a1.75 1.75 0 0 0 0-3.5zM49.624 64a1.751 1.751 0 0 0 1.75 1.75H93.7a1.75 1.75 0 0 0 0-3.5H51.374a1.751 1.751 0 0 0-1.75 1.75zM41.252 76.462H34.3a1.75 1.75 0 0 0 0 3.5h6.952a1.75 1.75 0 0 0 0-3.5zM41.252 90.673H34.3a1.75 1.75 0 0 0 0 3.5h6.952a1.75 1.75 0 1 0 0-3.5zM41.252 104.885H34.3a1.75 1.75 0 0 0 0 3.5h6.952a1.75 1.75 0 0 0 0-3.5zM34.3 62.25a1.75 1.75 0 0 0 0 3.5h6.952a1.75 1.75 0 1 0 0-3.5zM64 51.538a15.962 15.962 0 1 0-15.961-15.962A15.98 15.98 0 0 0 64 51.538zm0-28.423a12.462 12.462 0 1 1-12.461 12.461A12.475 12.475 0 0 1 64 23.115z"/><path d="m59.147 39.228-1.713 2.117a9.755 9.755 0 0 0 5.543 2.546v1.593h2.165v-1.522c3.449-.238 5.424-2.236 5.424-4.972 0-2.9-2.165-4.02-5.424-4.758V29.76a7.793 7.793 0 0 1 3.378 1.784l1.617-2.188a8.84 8.84 0 0 0-5-2.212v-1.476h-2.16v1.452c-2.926.357-4.9 2.331-4.9 4.9 0 2.807 1.974 3.854 4.9 4.615v4.639a8.136 8.136 0 0 1-3.83-2.046zm5.995-2.046c1.689.5 2.45 1 2.45 2.094 0 1.046-.832 1.951-2.45 2.141zm-4.068-5.424a2.246 2.246 0 0 1 1.9-2.045v3.949c-1.281-.453-1.9-.952-1.9-1.904z"/></svg>`,
                        route: '/sale',
                        isDropDown: false,
                        isShow: this.authService.hasPermission("/sale"),
                        childrenLi: [

                        ]
                    },

                ]
            },
            {
                id: '3',
                title: 'Danh mục',
                isShow: this.authService.hasPermissions(["/customer", "/product"]),
                icon: 'pi pi-receipt',
                isDropDown: false,
                childrenLi: [
                    {
                        id: '3.1',
                        title: 'Khách hàng',
                        icon: 'pi pi-user',
                        route: '/customer',
                        isDropDown: false,
                        isShow: this.authService.hasPermission("/customer"),
                        childrenLi: [
                        ]
                    },
                    {
                        id: '3.2',
                        title: 'Hàng hóa, dịch vụ',
                        icon: 'pi pi-box',
                        route: '/product',
                        isDropDown: false,
                        isShow: this.authService.hasPermission("/product"),
                        childrenLi: [
                        ]
                    },


                ]
            },
            {
                id: '5',
                title: 'Báo cáo',
                isShow: this.authService.hasPermission("/report/search") && window.innerWidth > 768,
                icon: 'pi pi-receipt',
                isDropDown: false,
                childrenLi: [
                    {
                        id: '5.1',
                        title: 'Báo cáo doanh thu',
                        icon: 'bi bi-file-earmark-bar-graph-fill',
                        route: '/sale/report/sale',
                        isShow: this.authService.hasPermission("/report/search") && window.innerWidth > 768,
                        isDropDown: false,
                        childrenLi: [
                            // { id: '4.3.1.1', title: 'Cuối ngày', icon: 'pi pi-receipt', route: '/sale/report/in-day', isChildLast: true },
                            // { id: '4.3.1.2', title: 'Bán hàng', icon: 'pi pi-receipt', route: '/sale/report/sale', isChildLast: true },
                            // { id: '4.3.1.3', title: 'Khách hàng', icon: 'pi pi-receipt', route: '/sale/report/customer', isChildLast: true },
                            // { id: '4.3.1.4', title: 'Hàng hóa', icon: 'pi pi-receipt', route: '/sale/report/goods', isChildLast: true },
                        ]
                    },



                ]
            },
            {
                id: '4',
                title: 'Hệ thống',
                isShow: this.authService.hasPermissions(["/user"]),
                icon: 'pi pi-receipt',
                isDropDown: false,
                childrenLi: [
                    {
                        id: '4.1',
                        title: 'Thông tin đơn vị',
                        icon: 'pi pi-building',
                        route: '',
                        isShowPopup: true,
                        isShow: this.authService.hasPermission("/donvi/update"),
                        isDropDown: false,
                        childrenLi: [
                        ]
                    },
                    {
                        id: '4.2',
                        title: 'Quản lý phân quyền',
                        icon: 'pi pi-lock',
                        isShow: this.authService.hasPermission("/role") && window.innerWidth > 768,
                        route: '/role',
                        isDropDown: false,
                        childrenLi: [
                        ]
                    },
                    {
                        id: '4.3',
                        title: 'Quản lý users',
                        icon: 'pi pi-users',
                        route: '/user',
                        isShow: this.authService.hasPermission("/user"),
                        isDropDown: false,
                        childrenLi: [
                        ]
                    },

                ]
            },

            {
                id: '5',
                title: 'Thiết lập',
                isShow: this.authService.hasPermissions(["/bill"]) && window.innerWidth > 768,
                icon: 'pi pi-spin pi-cog',
                isDropDown: false,
                childrenLi: [
                    // {
                    //     id: '4.1',
                    //     title: 'Tạo mẫu hóa đơn',
                    //     icon: 'pi pi-spin pi-cog',
                    //     route: '/invoice',
                    //     isDropDown: false,
                    //     childrenLi: [
                    //     ]
                    // },
                    {
                        id: '5.2',
                        title: 'Tạo mẫu in bill, báo cáo',
                        childrenLi: [],
                        isShow: this.authService.hasPermission("/bill") && window.innerWidth > 768,
                        icon: 'pi pi-spin pi-cog',
                        route: '/bill',
                        isDropDown: false,

                    },


                    // {
                    //     id: '5.4',
                    //     title: 'Báo cáo',
                    //     icon: 'pi pi-chart-scatter',
                    //     isShow: this.authService.hasPermission("/report/search") && window.innerWidth > 768,
                    //     isDropDown: true,
                    //     childrenLi: [
                    //         {
                    //             id: '4.4.1',
                    //             title: 'Bán hàng',
                    //             icon: 'pi pi-shop',
                    //             route: '/sale/report/sale',
                    //             isShow: this.authService.hasPermission("/report/search") && window.innerWidth > 768,
                    //             isDropDown: false,
                    //             childrenLi: [
                    //                 // { id: '4.3.1.1', title: 'Cuối ngày', icon: 'pi pi-receipt', route: '/sale/report/in-day', isChildLast: true },
                    //                 // { id: '4.3.1.2', title: 'Bán hàng', icon: 'pi pi-receipt', route: '/sale/report/sale', isChildLast: true },
                    //                 // { id: '4.3.1.3', title: 'Khách hàng', icon: 'pi pi-receipt', route: '/sale/report/customer', isChildLast: true },
                    //                 // { id: '4.3.1.4', title: 'Hàng hóa', icon: 'pi pi-receipt', route: '/sale/report/goods', isChildLast: true },
                    //             ]
                    //         },

                    //     ]
                    // },
                ]
            }

        ],
        loading: false,
    }));

    readonly toggleMenu = this.updater((state, isDesktop: boolean) => ({
        ...state,
        menuClick: true,
        isInactiveMenuDesktop: isDesktop ? !state.isInactiveMenuDesktop : state.isInactiveMenuDesktop,
        isActiveMenuMobile: isDesktop ? state.isActiveMenuMobile : !state.isActiveMenuMobile
    }));

    readonly toggleMenuKeepIcon = this.updater((state, isDesktop: boolean) => {
        // ...state,
        // menuClick: true,
        // isInactiveMenuDesktop: isDesktop ? !state.isInactiveMenuDesktop : state.isInactiveMenuDesktop,
        // isActiveMenuMobile: isDesktop ? state.isActiveMenuMobile : !state.isActiveMenuMobile
        const newState = {
            ...state,
            menuClick: true,
            isInactiveMenuDesktop: isDesktop ? !state.isInactiveMenuDesktop : state.isInactiveMenuDesktop,
            isActiveMenuMobile: isDesktop ? state.isActiveMenuMobile : !state.isActiveMenuMobile
        };

        // Tạo object lưu storage
        const storageData = {
            theme: 'light', // hoặc lấy từ state nếu bạn có theme trong state
            menu: {
                isCollapse: newState.isInactiveMenuDesktop.toString() // hoặc 'true'/'false' tùy ý bạn
            }
        };
        const mst = getMst();

        if (mst != "") {
            localStorage.setItem(`${mst}-__ACMAN_CONFIG`, JSON.stringify(storageData));
        }

        return newState;
    });

    readonly setHover = this.updater((state, isHover: boolean) => ({
        ...state,
        isHoverSidebar: isHover,
    }));

    readonly layoutClick = this.updater((state) => ({
        ...state,
        isActiveMenuMobile: (!state.menuClick && state.isActiveMenuMobile) ? false : state.isActiveMenuMobile,
        menuClick: false
    }));


    readonly menuClick = this.updater((state) => ({
        ...state,
        menuClick: true
    }));

    initLayoutVariables() {
        // Lấy dữ liệu từ localStorage
        const mst = getMst();
        let configStr = null;
        if (mst != "" && mst != undefined) {
            configStr = localStorage.getItem(`${mst}-__ACMAN_CONFIG`);
        }
        if (CusStorageManager.getFromLocalStorage("saleScreenMode") == null || CusStorageManager.getFromLocalStorage("saleScreenMode") == undefined) {
            CusStorageManager.saveToLocalStorage("saleScreenMode", 0);
        }

        // Biến default
        let isInactiveMenuDesktop = false;

        if (configStr) {
            try {
                const config = JSON.parse(configStr);

                // Kiểm tra nếu có menu và isCollapse
                if (config.menu && typeof config.menu.isCollapse !== 'undefined') {
                    // isCollapse lưu dạng string 'true' hoặc 'false', convert sang boolean
                    isInactiveMenuDesktop = config.menu.isCollapse === 'true';
                }
            } catch (error) {
                console.error('Error parsing __ACMAN_CONFIG from localStorage', error);
            }
        }

        // Gán giá trị vào biến trạng thái (ví dụ là this.isInactiveMenuDesktop)
        this.patchState({ isInactiveMenuDesktop });
    }

    readonly setFieldStore = this.updater((state: any, { key, data }: { key: string, data: any }) => {
        return { ...state, [key]: data };
    });

}
