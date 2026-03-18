import { Component, OnInit } from '@angular/core';
import { InputTextModule } from 'primeng/inputtext';
import { CheckboxModule } from 'primeng/checkbox';
import { ButtonModule } from 'primeng/button';
import { InputGroupModule } from 'primeng/inputgroup';
import { InputGroupAddonModule } from 'primeng/inputgroupaddon';
import { AsyncPipe, LowerCasePipe, NgClass, NgIf } from '@angular/common';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';

import { Observable } from 'rxjs';
import { FloatLabelModule } from 'primeng/floatlabel';
import { UtilService } from '../../core/services/util.service';
import { LoginReq, LoginRequest } from '../../core/models/request/auth/login-request';
import { AuthRequest, AuthStore } from '../../core/stores/auth.store';
import { MessageService } from 'primeng/api';
import { usePreset } from '@primeng/themes';
import { DefaultPreset, GreenPreset } from '../../../my-preset';
import { SelectModule } from 'primeng/select';
import {
  TranslateService,
  TranslatePipe
} from "@ngx-translate/core";
import { ToastModule } from 'primeng/toast';
import { CusStorageManager } from 'app/core/services/storage.service';
import { notiTime } from '@shared/utils/utils';
import { NetworkService } from 'app/core/services/network.service';
declare var $: any;
@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    InputTextModule,
    CheckboxModule,
    ButtonModule,
    InputGroupModule,
    NgClass,
    InputGroupAddonModule,
    NgIf,
    IconFieldModule,
    InputIconModule,
    AsyncPipe,
    FloatLabelModule,
    FormsModule,
    SelectModule, TranslatePipe,
    LowerCasePipe,
    ToastModule

  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {
  loginForm: FormGroup;
  authVm$: Observable<any>;
  showPassword = true;
  inputPasswordType = "password";
  isMobile: boolean = window.innerWidth <= 768;

  languages = [
    { id: 1, name: 'Vietnamese', value: 1, code: 'vi', icon: '/assets/images/lang/vn.png' },
    // { id: 2, name: 'English', value: 2, code: 'en', icon: '/assets/images/lang/us.png' },
    // { id: 3, name: 'Tiếng Trung', value: 3, code: 'zh', icon: '/assets/images/lang/cn.png' },
    // { id: 4, name: 'Tiếng Hàn', value: 4, code: 'ko', icon: '/assets/images/lang/kr.png' },
    // { id: 5, name: 'Tiếng Nhật', value: 5, code: 'ja', icon: '/assets/images/lang/jp.png' },
  ]
  selectedLanguage = this.languages[0];

  color: boolean = false;
  constructor(
    private fb: FormBuilder,
    private authStore: AuthStore,
    private utilService: UtilService,
    private messageService: MessageService,
    private translate: TranslateService,
    private networkService: NetworkService
  ) {
    var lastMst = CusStorageManager.getFromLocalStorage("mst") != null ? CusStorageManager.getFromLocalStorage("mst") : "";
    this.loginForm = this.fb.group({
      taxCode: [lastMst, Validators.required],
      username: ['', Validators.required],
      password: ['', Validators.required]
    });

    this.authVm$ = this.authStore.authVm$;
    // this.loginMessage$.subscribe(messages => {
    //   if (messages != null) {
    //     const errorMessage = messages[0];
    //     this.messageService.add({
    //       severity: errorMessage.severity,
    //       summary: errorMessage.severity === 'error' ? 'Đăng nhập thất bại' : 'Thông báo',
    //       detail: errorMessage.detail,
    //       life: 1300
    //     });
    //   }
    // });

    this.translate.addLangs(['en', 'vi']);
    this.translate.setDefaultLang('vi');
    this.translate.use('vi');
  }

  ngOnInit(): void {
    $("body").addClass("not-login");
  }

  hasErrorInput(controlName: string, errorName: string): boolean {
    const control = this.loginForm.get(controlName);
    if (control == null) {
      return false;
    }
    return (control.dirty || control.touched) && control.hasError(errorName);
  }

  login() {
    if (this.loginForm.invalid) {
      this.utilService.validateAllFields(this.loginForm);
      return;
    }

    if (this.networkService.isOffline()) {      
      return;
    }

    if (CusStorageManager.getFromLocalStorage("authToken")) {
      var req: AuthRequest = {
        isLogin: true,
        onLogin: () => {
          this.loginFn();
        }
      }
      this.authStore.logout(req);
    } else {
      this.loginFn();
    }
  }

  loginFn() {

    const request: LoginRequest = { taxCode: this.loginForm.value.taxCode, username: this.loginForm.value.username, password: this.loginForm.value.password };

    const req: LoginReq = {
      req: request,
      onSuccess: (errorMessage: any) => {
        this.messageService.add({
          severity: errorMessage[0].severity,
          summary: errorMessage[0].severity === 'error' ? 'Đăng nhập thất bại' : 'Thông báo',
          detail: errorMessage[0].detail,
          life: notiTime
        });
        this.authStore.setFieldStore({key: 'loading', data: false})

        // this.loading$
      }
    }
    this.authStore.login(req);
  }
  showHidePassword() {
    if (this.inputPasswordType === 'password') {
      this.inputPasswordType = 'text';
      this.showPassword = false;
    } else {
      this.inputPasswordType = 'password';
      this.showPassword = true;
    }
  }

  switchTheme() {
    this.color = !this.color;
    if (this.color) {
      usePreset(GreenPreset);
    } else {
      usePreset(DefaultPreset);
    }
  }

  switchLang(lang: any) {
    this.translate.use(lang.value.code);
  }
}
