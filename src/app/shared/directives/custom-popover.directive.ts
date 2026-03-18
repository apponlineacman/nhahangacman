import {
  Directive,
  ElementRef,
  HostListener,
  Input,
  Renderer2,
  ViewContainerRef,
  ComponentRef,
  OnDestroy,
  ComponentFactoryResolver,
  Injector,
  Type
} from '@angular/core';

@Directive({
  selector: '[appCustomPopover]'
})
export class CustomPopoverDirective implements OnDestroy {
  @Input('appCustomPopover') popoverComponent!: Type<any>;
  @Input() appCustomPopoverData: any;

  private popoverElement: HTMLElement | null = null;
  private componentRef: ComponentRef<any> | null = null;
  private globalClickUnlistener!: () => void;

  constructor(
    private el: ElementRef,
    private renderer: Renderer2,
    private vcr: ViewContainerRef,
    private componentFactoryResolver: ComponentFactoryResolver,
    private injector: Injector
  ) { }

  @HostListener('click', ['$event'])
  onClick(event: MouseEvent) {
    event.stopPropagation();
    this.popoverElement ? this.hidePopover() : this.showPopover();
  }

  private showPopover() {
    const hostRect = this.el.nativeElement.getBoundingClientRect();

    // 👉 Tạo popover container
    this.popoverElement = this.renderer.createElement('div');
    this.renderer.setStyle(this.popoverElement, 'position', 'fixed');
    this.renderer.setStyle(this.popoverElement, 'top', `${hostRect.bottom + 6}px`);
    this.renderer.setStyle(this.popoverElement, 'left', `0px`);
    this.renderer.setStyle(this.popoverElement, 'background', '#fff');
    this.renderer.setStyle(this.popoverElement, 'padding', '12px');
    this.renderer.setStyle(this.popoverElement, 'border-radius', '8px');
    this.renderer.setStyle(this.popoverElement, 'box-shadow', '0 8px 20px rgba(0,0,0,0.15)');
    this.renderer.setStyle(this.popoverElement, 'z-index', '9999');
    this.renderer.setStyle(this.popoverElement, 'min-width', '180px');
    this.renderer.setStyle(this.popoverElement, 'opacity', '0');
    this.renderer.setStyle(this.popoverElement, 'transform', 'translateY(-10px)');
    this.renderer.setStyle(this.popoverElement, 'transition', 'opacity 0.25s ease, transform 0.25s ease');

    // 👉 Tạo component instance
    const componentFactory = this.componentFactoryResolver.resolveComponentFactory(this.popoverComponent);
    this.componentRef = componentFactory.create(this.injector);

    // 👉 Bind data vào component
    if (this.appCustomPopoverData) {
      Object.keys(this.appCustomPopoverData).forEach(key => {
        if (this.componentRef!.instance.hasOwnProperty(key)) {
          this.componentRef!.instance[key] = this.appCustomPopoverData[key];
        }
      });
    }

    // 👉 Detect changes và gắn vào DOM
    this.componentRef.changeDetectorRef.detectChanges();
    this.renderer.appendChild(this.popoverElement, this.componentRef.location.nativeElement);
    this.renderer.appendChild(document.body, this.popoverElement);

    requestAnimationFrame(() => {
      const width = this.popoverElement!.offsetWidth;
      const left = hostRect.right - width;
      this.renderer.setStyle(this.popoverElement!, 'left', `${left}px`);
      this.renderer.setStyle(this.popoverElement!, 'opacity', '1');
      this.renderer.setStyle(this.popoverElement!, 'transform', 'translateY(0)');
    });

    this.globalClickUnlistener = this.renderer.listen('document', 'click', (e: MouseEvent) => {
      const isInside = this.el.nativeElement.contains(e.target);
      const isPopover = this.popoverElement?.contains(e.target as Node);
      if (!isInside && !isPopover) {
        this.hidePopover();
      }
    });
  }

  private hidePopover() {
    if (this.popoverElement) {
      this.renderer.setStyle(this.popoverElement, 'opacity', '0');
      this.renderer.setStyle(this.popoverElement, 'transform', 'translateY(-10px)');

      setTimeout(() => {
        if (this.popoverElement) {
          this.renderer.removeChild(document.body, this.popoverElement);
          this.popoverElement = null;
        }
      }, 250);
    }

    if (this.componentRef) {
      this.componentRef.destroy();
      this.componentRef = null;
    }

    if (this.globalClickUnlistener) {
      this.globalClickUnlistener();
    }
  }

  updatePopoverData(data: any) {
    this.appCustomPopoverData = data;

    // Nếu popover đang hiển thị thì cập nhật data
    if (this.popoverElement && this.componentRef) {
      Object.keys(data).forEach(key => {
        if (this.componentRef!.instance.hasOwnProperty(key)) {
          this.componentRef!.instance[key] = data[key];
        }
      });
      this.componentRef.changeDetectorRef.detectChanges();
    }
  }

  ngOnDestroy(): void {
    this.hidePopover();
  }
}