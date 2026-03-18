import { animate, style, transition, trigger } from '@angular/animations';
import { AfterViewInit, Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, OnInit } from '@angular/core';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { MenuModule } from 'primeng/menu';
import { MenuItem } from 'primeng/api';
import { LayoutStore } from '../../../../core/stores/layout.store';
import { AuthRequest, AuthStore } from '../../../../core/stores/auth.store';
import { UnitStore } from 'app/core/stores/unit.store';
import { Observable } from 'rxjs';
import { AsyncPipe, NgClass, NgIf } from '@angular/common';
import { AmPmenuComponent } from '@hello_nam/ui-sdk';
import { Router } from '@angular/router';
import { SelectButtonModule } from 'primeng/selectbutton';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { SliderModule } from 'primeng/slider';
import { PrimeNG } from 'primeng/config';
import { blueSemantic, componentReset, createCustomPreset, greenSemantic } from 'my-preset';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import Aura from '@primeng/themes/aura';
import Lara from '@primeng/themes/lara';
import Material from '@primeng/themes/material';
import { AccountProfileComponent } from 'app/features/profile/components/account-profile/account-profile.component';
import { UntilDestroy } from '@ngneat/until-destroy';
import { AuthService } from 'app/core/services/api/auth.service';
declare var $: any;

@UntilDestroy()
@Component({
  selector: 'app-top-bar',
  imports: [IconFieldModule,
    InputIconModule,
    InputTextModule, OverlayPanelModule,
    SelectButtonModule,
    NgIf,
    NgClass,
    FormsModule,
    MenuModule,
    ReactiveFormsModule,
    MenuModule, NgIf, AsyncPipe, AmPmenuComponent, SliderModule, ToggleSwitchModule,
    AccountProfileComponent
  ],
  templateUrl: './top-bar.component.html',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  animations: [
    trigger('dropdownAnimation', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(-10px)' }),
        animate('300ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ opacity: 0, transform: 'translateY(-10px)' }))
      ])
    ])
  ]
})

export class TopBarComponent implements AfterViewInit, OnInit {
  headerTitleDialog: string = "Thông tin đơn vị";
  isVisible: boolean = false;
  dataVm$: Observable<any>;
  dataLayout$: Observable<any>;
  userItems!: MenuItem[];
  languageItems!: MenuItem[];
  isActive: boolean | null = null;
  isDropdown: boolean = false;
  isMobile: any = window.innerWidth<=768;

  colors: any = [
    { id: 1, name: 'Blue', value: 'blue', color: 'bg-blue-500' },
    { id: 1, name: 'Green', value: 'green', color: 'bg-green-500' },
    // { id: 1, name: 'Purple', value: 'purple', color: 'bg-purple-500' },
  ];

  stateOptions: any = [
    { id: 1, label: 'Aura', value: 1 },
    { id: 2, label: 'Lara', value: 2 },
    { id: 3, label: 'Material', value: 3 },
  ];

  stateTypeOptions: any = [
    { id: 1, label: 'Kiểu 1', value: 1 },
    { id: 2, label: 'Kiểu 2', value: 2 },
  ];

  stateNavLayoutOptions: any = [
    { id: 1, label: 'Top', value: 1 },
    { id: 2, label: 'Left', value: 2 },
  ];
  stateFontSizeOptions: any = [
    { id: 1, label: 'Top', value: 1 },
    { id: 2, label: 'Left', value: 2 },
  ];
  stateFontFamilyOptions: any = [
    { id: 1, label: 'Inter', value: 1 },
    { id: 2, label: 'Popin', value: 2 },
  ];

  selectedColor: string = 'blue';
  selectedTheme: any = this.stateOptions[1].value;
  selectedFont: any = this.stateFontFamilyOptions[0].value
  selectedSize: any;
  selectedModeSidebar: any;
  selectedDarkMode: any;
  selecteNewUi: any;

  username:any;
  constructor(
    private eRef: ElementRef,
    private layout: LayoutStore,
    private authStore: AuthStore,
    private unitStore: UnitStore,
    private router: Router,
    private authService:AuthService,
    private primeng: PrimeNG,
    private layoutStore:LayoutStore

  ) {
    this.userItems = [
      // { label: 'Hồ sơ', icon: 'pi pi-users', command: () => { this.handleRedirect() }, styleClass: 'p-[0.1rem]', iconClass: 'text-[var(--color-a-menu)]', },
      // { label: 'Cài đặt', icon: 'pi pi-cog', command: () => { this.handleRedirect() }, styleClass: 'p-[0.1rem]', iconClass: 'text-[var(--color-a-menu)]', },
      { label: 'Đăng xuất', command: () => { this.handleLogout() }, icon: 'pi pi-sign-out', styleClass: 'p-[0.1rem]', iconClass: 'text-[var(--color-a-menu)]' }
    ]
    this.languageItems = [
      
      // {
      //   label: 'Chinese',
      //   image: "../../../../../assets/images/lang/cn.png",

      //   command: () => { },
      //   icon: 'cn',
      //   styleClass: 'p-[0.1rem]',
      //   iconClass: 'text-[var(--color-a-menu)]'
      // },
      {
        label: 'Vietnamese',
        image: "../../../../../assets/images/lang/vn.png",

        command: () => { },
        icon: 'vn',
        styleClass: 'p-[0.1rem]',
        iconClass: 'text-[var(--color-a-menu)]'
      }
    ]

    this.dataVm$ = this.unitStore.dataUnitVm$;
    this.username = this.authService.getUsernameFromToken();
    this.dataLayout$ = this.layout.layoutVm$;
  }

  handleLogout() {
    var req:AuthRequest = {
      isLogin: false,
      onLogin: () => {

      }
    }
    this.authStore.logout(req);

  }
  handleRedirect() {
    // this.router.navigate(['profile'])
    this.isVisible = true;
  }

  ngOnInit(): void {
    this.getInforDonVi();

  }

  ngAfterViewInit(): void {

  }

  handleDropdown(event: Event): void {
    this.isActive = !this.isActive;
  }

  doToggleMenuLeft(evt: MouseEvent): void {
    this.layout.toggleMenu(this.isDesktop());
    evt.preventDefault();
  }


  isDesktop(): boolean {
    return window.innerWidth >= 991;
  }

  getInforDonVi() {
    this.unitStore.getDetailUnit();
  }

  showDropdown() {
    this.isDropdown = !this.isDropdown;
  }

  changeColorLayout(item: any) {
    this.selectedColor = item;
    this.changePreset(this.selectedTheme, this.selectedColor);
  }

  onThemeChange(item: any) {
    this.selectedTheme = item.value;
    this.changePreset(this.selectedTheme, this.selectedColor);
  }

  onChangeFont(font: any) {
    document.documentElement.style.setProperty('--font-family', font.value == 1 ? '"Inter", -apple-system, BlinkMacSystemFont, "San Francisco", "Segoe UI", Roboto, "Helvetica Neue", sans-serif' : ' "Poppins", sans-serif');

  }

  changePreset(selectedTheme: any, selectedColor: any) {
    var currentPreset = selectedTheme == 1 ? Aura : (selectedTheme == 2 ? Lara : Material);

    var preset = createCustomPreset(currentPreset, selectedColor == 'blue' ? blueSemantic : (selectedColor == 'green' ? greenSemantic : ''), componentReset)

    this.primeng.theme.set({
      preset: preset
    });
  }

  onChangeFontSize($event: any) {
    this.selectedSize = $event.value;
    document.documentElement.style.setProperty('--font-size', this.selectedSize + "px");
  }

  changeSideBarColor($event: any) {
    if ($event.checked == true) {
      //đen
      $(".layout-sidebar").addClass('black-sidebar')
    } else {
      //trắng
      $(".layout-sidebar").removeClass('black-sidebar')
    }
  }

  changeDarkMode($event: any) {
    const el = document.body
    if ($event.checked == true) {
      el.classList.add('dark-mode');
    } else {
      el.classList.remove('dark-mode');
    }
  }

  onChangeNavLayout($event: any) {
    //ta sẽ  change state side bar top 
    //rồi ở features check if elese
    //rồi thay layout side bar ẩn và tạo menu ở top sao cho hợp lý là oke
  }

  onHide($event: any) {
    this.isVisible = false;
    this.layoutStore.setFieldStore({key: "isShowPopUp", data: false});

  }
  onChangeNewUi($event: any) {
    // Khi user chọn giao diện mới (layout mới)

    // 1. Update state lưu giao diện đang dùng (ví dụ lưu vào store hoặc service)
    //    để toàn app biết layout hiện tại

    // 2. Ở phần route hoặc feature quản lý layout,
    //    ta reload trang hoặc chuyển route để áp dụng layout mới

    // 3. Khi layout mới được load,
    //    sẽ dùng các component:
    //      - Nếu component dùng chung logic và style thì tái sử dụng bình thường
    //      - Nếu component có style khác nhau giữa các layout,
    //        có thể xử lý bằng cách truyền biến theme,
    //        hoặc dùng class CSS như `dark:text-blue` (Tailwind) dựa trên class cha (ví dụ `.dark`)

    // 4. Nếu cấu trúc layout thay đổi nhiều, ta tách layout component riêng,
    //    hoặc nếu logic khác biệt nhiều thì viết module/component mới hoàn toàn

    // 5. Trong trường hợp logic giống nhưng style và cấu trúc HTML khác,
    //    có thể:
    //      - Viết logic chung (service, base class)
    //      - Copy template cũ, sửa style cho phù hợp layout mới
  }
}