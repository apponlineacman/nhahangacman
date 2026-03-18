import { Component } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../shared/components/layout/sidebar/sidebar.component';
import { TopBarComponent } from '../shared/components/layout/top-bar/top-bar.component';
import { filter, Observable } from 'rxjs';
import { AsyncPipe, NgClass, NgIf, registerLocaleData } from '@angular/common';
import { LayoutStore } from '../core/stores/layout.store';
// import { LoadingService } from '../core/services/loading.service';
// import { LoadingComponent } from "../shared/components/loading/loading.component";
import localeVi from '@angular/common/locales/vi'; // Import locale vi-VN
import { FooterbarComponent } from '@shared/components/layout/footerbar/footerbar.component';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { SessionCheckService } from 'app/core/services/session-check.service';
import { LoadingComponent } from '@hello_nam/ui-sdk';
import { OrderStore } from 'app/core/stores/sale.store';



// Đăng ký locale 'vi-VN'
registerLocaleData(localeVi, 'vi-VN');

@UntilDestroy()
@Component({
  selector: 'app-feature',
  imports: [
    RouterOutlet,
    SidebarComponent,
    TopBarComponent,
    NgIf,
    AsyncPipe,
    NgClass,
    FooterbarComponent,
    LoadingComponent
  ],
  templateUrl: './features.component.html',
  standalone: true
})
export class FeaturesComponent {
  layoutVm$!: Observable<any>;
  loading$!: Observable<boolean>;
  currentRouter: string = '';
  isMobile: boolean = window.innerWidth <= 768;
  showRouterOutlet: boolean = true;
  routesWithoutScrollbar = ["/sale", "/user", "/product", "/customer"];
  routersWithoutLayout: Array<string> = [
    "/invoice/create",
    "/invoice/edit",
    "/sale/create",
    // "/sale/report/sale",
    // "/bill"
  ];

  constructor(private router: Router,
    private readonly layout: LayoutStore,
    private sessionService: SessionCheckService,
    private orderStore:OrderStore
  ) {

  }

  async ngOnInit() {
    this.loading$ = this.orderStore.getOrderExcelLoading$;
  
    this.checkRoute(this.router.url);
    this.currentRouter = this.router.url;

    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      untilDestroyed(this)
    ).subscribe(() => {
      this.checkRoute(this.router.url);
      this.currentRouter = this.router.url;
      if (window.innerWidth <= 768) {
        this.layout.layoutClick();
      }
    });

    this.layout.loadMenu();
    this.layoutVm$ = this.layout.layoutVm$;
  }


  doLayoutClick(event: Event): void {
    this.layout.layoutClick();
  }

  private checkRoute(currentRoute: string): void {
    this.showRouterOutlet = !this.routersWithoutLayout.some(route => {
      const routePattern = new RegExp(`^${route}(/|$)`);
      return routePattern.test(currentRoute);
    });
  }

  shouldRemoveScrollBar(url: string): boolean {
    return this.routesWithoutScrollbar.some(path =>
      new RegExp(`^${path}$`).test(url)
    );
  }
}
