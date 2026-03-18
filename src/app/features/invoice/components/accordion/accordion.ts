import { animate, state, style, transition, trigger } from '@angular/animations';
import { AfterContentInit, ChangeDetectionStrategy, Component, computed, ContentChildren, EventEmitter, forwardRef, HostBinding, HostListener, inject, input, Input, model, Output, QueryList, signal } from '@angular/core';
import { uuid } from '@primeuix/utils';
import { NgIf } from '@angular/common';
import { ChevronDownIcon } from 'primeng/icons/chevrondown';
import { ChevronUpIcon } from 'primeng/icons/chevronup';
import { ContentEditorComponent } from '../content-editor/content-editor.component';

//thực hiện nhiệm vụ tạo accordion gồm chức năng sau
/**
 * 1.header
 * +hover:change color
 * +click: - show panel
 *        - change icon up to down
 *         - change background
 * +unclick -close panel 
 *          - change icon down to up
 *          - change background
 * +ctrl   - select more accordion
 */

/**
 * lớp accordion (show panel()->active bg, change icon down to up, change text,headerStyleHover property,headerstylekeepctrl: property)
 * lớp accordion header (click, hover, ctrl)
 * lớp accordion content
 * lớp accordion panel chưa header accordion and content accordion
 */

/**Mở nhiều item cùng 1 thời điểm */



@Component({
  selector: 'app-accordion-header',
  standalone: true,
  imports: [NgIf, ChevronDownIcon, ChevronUpIcon,],
  template: `<ng-content/>
   <ng-container *ngIf="active()">
                <span *ngIf="appAccordion.collapseIcon" [class]="appAccordion.collapseIcon" [attr.aria-hidden]="true"></span>
                <ChevronDownIcon *ngIf="!appAccordion.collapseIcon"  [attr.aria-hidden]="true" />
            </ng-container>
            <ng-container *ngIf="!active()">
                <span *ngIf="appAccordion.expandIcon" [class]="appAccordion.expandIcon"  [attr.aria-hidden]="true"></span>
                <ChevronUpIcon *ngIf="!appAccordion.expandIcon"  [attr.aria-hidden]="true" />
            </ng-container>
  `,
  host: {
    '[class.p-accordionheader]': 'true',
    '[attr.id]': 'id()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AccordionHeader {
  @HostBinding('class') get hostClass() {
    return this.styleClass;
  }
  @Output() selected: EventEmitter<OutputAccordion> = new EventEmitter<OutputAccordion>();

  appAccordion = inject(forwardRef(() => Accordion));

  appAccordionPanel = inject(forwardRef(() => AccordionPanel));

  appContent = inject(forwardRef(() => AccordionContent));

  id = computed(() => `${this.appAccordion.id()}_accordionheader_${this.appAccordionPanel.value()}`);

  active = computed(() => this.appAccordionPanel.active());

  @Input() styleClass: string | undefined;

  static selectedIds: Set<string> = new Set(); // Giữ danh sách ID đã chọn
  static currentSection: string = "1"

  @HostListener('click', ['$event']) onClick(event: KeyboardEvent) {
    let idSection = ["1", "2"]
    if (idSection.includes(this.appAccordionPanel.value()) && this.appAccordionPanel.value() != AccordionHeader.currentSection) {
      if (AccordionHeader.selectedIds.size > 0) {
        AccordionHeader.selectedIds.clear();
        AccordionHeader.currentSection = "2";
      }
    }
    if (idSectionGrouped.includes(this.appAccordionPanel.id) && !idSection.includes(this.appAccordionPanel.value())) {


      if (event.ctrlKey) {  // Nếu giữ phím Ctrl
        // let isActive = !this.active();

        let isActive = this.appAccordionPanel.valueKeepControl();



        if (!isActive) {
          AccordionHeader.selectedIds.add(this.appAccordionPanel.value());
          this.appAccordionPanel.updateValueKeepControl(true);

        } else {
          AccordionHeader.selectedIds.delete(this.appAccordionPanel.value());
          this.appAccordionPanel.updateValueKeepControl(undefined);
        }
        // this.appAccordionPanel.updateValueKeepControl(true);
        
        // // Emit danh sách các ID đã chọn
        this.selected.emit({
          idHeaderSelected: AccordionHeader.selectedIds,
          // isActive: this.active
        });
        // AccordionHeader.selectedIds.clear();
        //thực hiện emit mảng dữ liệu ra ngoài

      } else {
        this.changeActiveValue(this.appAccordionPanel.value());
        // Reset nếu không giữ Ctrl
        if (AccordionHeader.selectedIds.size > 0) {
          AccordionHeader.selectedIds.clear();
        }
        if (this.active()) {
          AccordionHeader.selectedIds.add(this.appAccordionPanel.value());
        }
        this.appAccordion.closeAllPanelActiveCtrl();

        let object = {
          id: this.appAccordionPanel.id!,
          isActive: false,
          idBg: '-1'
        }
        if (this.active()) {
          object = { ...object, isActive: true };
          this.selected.emit(object);

        } else {
          object = { ...object, isActive: false };
          this.selected.emit(object);

        }

        // if (!this.active()) {
        this.appAccordion.toggleAccordion(this.active());
        // }

        // this.active = true;

        // this.selected.emit({
        //   id: this.id,
        //   isActive: true
        // });
      }
    } else {

      this.changeActiveValue(this.appAccordionPanel.value());

      let object = {
        id: this.appAccordionPanel.id!,
        isActive: false,
        idBg: '-1'
      }
      if (this.active()) {
        object = { ...object, isActive: true };
        this.selected.emit(object);

      } else {
        object = { ...object, isActive: false };

        this.selected.emit(object);

      }

      // if (!this.active()) {
      this.appAccordion.toggleAccordion(this.active());
      // }

    }
  }

  changeActiveValue(value: string): void {
    this.appAccordion.updateValue(value);
  }


}

@Component({
  selector: 'app-accordion-content',
  imports: [],
  standalone: true,
  template: `<div class="app-accordioncontent-content">
  <ng-content />
</div>`,
  host: {
    '[class.app-accordioncontent]': 'true',
    '[attr.id]': `id()`,
    '[@content]': `active() && !activeKeepControl()
            ? { value: 'visible', params: { transitionParams: acAccordion.transitionOptions } }
            : { value: 'hidden', params: { transitionParams: acAccordion.transitionOptions } }`
  },
  animations: [
    trigger('content', [
      // Define states
      state('hidden', style({
        height: '0',
        visibility: 'hidden',
        opacity: 0,
        transform: 'translateY(-20px)'
      })),
      state('visible', style({
        height: '*',
        visibility: 'visible',
        opacity: 1,
        transform: 'translateY(0)'
      })),

      // transition('visible <=> hidden', [animate('{{transitionParams}}')]),
      transition('hidden => visible', [
        style({ height: '0', opacity: 0, transform: 'translateY(-10px)' }),
        animate('150ms ease-in',
          style({ height: '*', opacity: 1, transform: 'translateY(0)' })
        )
      ]),

      // Đóng NHANH (ease-in, 200ms)
      transition('visible => hidden', [
        animate('150ms ease-in',
          style({ height: '0', opacity: 0, transform: 'translateY(-10px)' })
        )
      ]),

      transition('void => *', animate(0))
    ])
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccordionContent {
  acAccordion = inject(forwardRef(() => Accordion));

  acPanel = inject(forwardRef(() => AccordionPanel));

  active = computed(() => this.acPanel.active());

  activeKeepControl = computed(() => this.acPanel.valueKeepControl());

  id = computed(() => `${this.acAccordion.id()}_accordioncontent_${this.acPanel.value()}`);


}


@Component({
  selector: 'app-accordion-panel',
  imports: [],
  standalone: true,
  template: `
  <ng-content />
`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.p-accordionpanel-active]': 'active() || valueKeepControl()',
    '[class.p-accordionpanel]': 'true',
  }

})
export class AccordionPanel {

  acAccordion = inject(forwardRef(() => Accordion));

  @HostBinding('class') get hostClass() {
    return this.styleClass;
  }

  @HostBinding('style') get hostStyle() {
    return this.style;
  }

  @HostBinding('id') get hostId() {
    return this.id;
  }


  @Input() style: { [klass: string]: any } | null | undefined;

  @Input() styleClass: string | undefined;

  @Input() id: string | undefined;

  value = model<undefined | null | string | number | string[] | number[]>(undefined);

  active = computed(() => this.acAccordion.value() === this.value());

  valueKeepControl = model<undefined | null | string | number | string[] | number[]>(undefined);

  updateValueKeepControl(value: string): void {
    const currentValue = this.valueKeepControl();

    if (currentValue === value) {
      this.valueKeepControl.set(undefined);
    } else {
      this.valueKeepControl.set(value);
    }

    // if (!this.value()) {
    //   this.panels.forEach(panel => panel.active.set(false));
    // }
  }

  // active = model<boolean>(false);

  // ngOnInit() {
  //   this.active.set(this.acAccordion.value() === this.value());
  // }
}


@Component({
  selector: 'app-accordion',
  standalone: true,
  template: '<ng-content/>',
  host: {
    '[class.app-accordion]': 'true',
    '[class.app-component]': 'true'
  },
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Accordion implements AfterContentInit {

  @HostBinding('class') get hostClass() {
    return this.styleClass;
  }

  @HostBinding('style') get hostStyle() {
    return this.style;
  }

  @Input() style: { [klass: string]: any } | null | undefined;

  @Input() styleClass: string | undefined;

  @Input() expandIcon: string | undefined;

  @Input() collapseIcon: string | undefined;

  @Input() transitionOptions: string = '400ms cubic-bezier(0.86, 0, 0.07, 1)';

  value = model<undefined | null | string | number | string[] | number[]>(undefined);



  id = signal(uuid('pn_id_'));

  // @ContentChildren(AccordionTab1, { descendants: true }) tabList: QueryList<AccordionTab1> | undefined;
  // @ContentChildren(forwardRef(() => AccordionPanel), { descendants: true }) panels!: QueryList<AccordionPanel>;
  @ContentChildren(forwardRef(() => ContentEditorComponent), { descendants: true })
  contentEditors!: QueryList<ContentEditorComponent>;
  @ContentChildren(forwardRef(() => Accordion), { descendants: true }) nestedAccordions!: QueryList<Accordion>;

  multiple = input(false);

  multiple1(): void {

  }

  ngAfterContentInit() {

  }


  closeAllPanelActiveCtrl() {
    // if (!this.panels || this.panels.length === 0) {
    //   console.warn('No panels found!');
    //   return;
    // }
    const panels = this.contentEditors
      .map(item => item.panels?.toArray?.() ?? []) // lấy mảng panels từ mỗi contentEditor
      .flat(); // gộp thành 1 mảng phẳng

    panels.forEach(panel => panel.valueKeepControl.set(undefined));
    // console.log('dksdk', this.contentEditors);
    // this.contentEditors.forEach(editor => {
    //   console.log('AccordionPanel từ contentEditor:', editor.panels);
    // });
  }

  initTabs() {
    // this.tabs = (this.tabList as QueryList<AccordionTab1>).toArray();
  }


  toggleAccordion(isClose: boolean) {

    // this.active = !this.active;
    // Nếu đóng, thì đóng tất cả accordion con
    this.nestedAccordions.forEach((accordion) => (accordion.updateValue("-1")));

    if (!isClose) {
    }
  }

  updateValue(value: string): void {
    const currentValue = this.value();

    if (currentValue === value) {
      this.value.set(undefined);
    } else {
      this.value.set(value);
    }

    // if (!this.value()) {
    //   this.panels.forEach(panel => panel.active.set(false));
    // }
  }


  setValueToUndefined(): void {
    this.value.set(undefined);
    // this.updatePanels();
  }
}

// //tìm hiểu thêm
// @Component({
//   selector: 'p-accordionTab1',
//   imports: [ChevronDownIcon, ChevronUpIcon,NgIf],
//   template: `
//     <button 
//     (click)="toggle()"
//     >
//      {{header}}

//      <ng-container *ngIf="selected">
//       <ChevronUpIcon />
//      </ng-container>
//      <ng-container *ngIf="!selected">
//       <ChevronDownIcon />
//      </ng-container>
//     </button>
//     <div
//     [@tabContent]="selected ? { value: 'visible', params: { transitionParams: transitionOptions } } : { value: 'hidden', params: { transitionParams: transitionOptions } }"
//     >
//   <ng-content/>
// </div>
//   `,
//   animations: [
//     trigger('tabContent', [
//       state(
//         'hidden',
//         style({
//           height: '0',
//           visibility: 'hidden'
//         })
//       ),
//       state(
//         'visible',
//         style({
//           height: '*',
//           visibility: 'visible'
//         })
//       ),
//       transition('visible <=> hidden', [animate('{{transitionParams}}')]),
//       transition('void => *', animate(0))
//     ])
//   ],
//   host: {
//     '[class.p-accordionpanel]': 'true',
//   },
//   changeDetection: ChangeDetectionStrategy.OnPush,
//   encapsulation: ViewEncapsulation.None
// })
// export class AccordionTab1 {
//   public readonly cd: ChangeDetectorRef = inject(ChangeDetectorRef);
//   acAccordion = inject(forwardRef(() => Accordion));

//   @Input() header!: string;

//   @Input() transitionOptions: string = '400ms cubic-bezier(0.86, 0, 0.07, 1)'

//   private _selected: boolean = false;

//   @Input() get selected(): boolean {
//     return this._selected;
//   }

//   set selected(val: boolean) {
//     this._selected = val;
//   }

//   toggle(): void {
//     let index = this.findTabIndex();
//     console.log(index);

//     //nếu mà accordion header này đang mở panel thì đóng lại thì set là false
//     if (this.selected) {
//       this.selected = false;
//       // this.accordion.onClose.emit({ originalEvent: event, index: index });
//     } else {
//       //nếu mà đang đóng thì kiểm tra để mở nó ra  mà trước khi mở nó ra thì đóng hết các cái khác lại nhé
//       //nếu mà không có mở nhiều tab cùng 1 lúc thì 
//       if (!this.acAccordion.multiple()) {

//         for (var i = 0; i < this.acAccordion.tabs.length; i++) {
//           if (this.acAccordion.tabs[i].selected) {
//             this.acAccordion.tabs[i].selected = false;
//             // this.acAccordion.tabs[i].selectedChange.emit(false);
//             this.acAccordion.tabs[i].cd.markForCheck();
//           }
//         }
//       }

//       this.selected = true;
//       // this.loaded = true;
//       // this.accordion.onOpen.emit({ originalEvent: event, index: index });
//     }

//     // this.selectedChange.emit(this.selected);
//     // this.accordion.updateActiveIndex();
//     this.cd.markForCheck();

//     event?.preventDefault();
//   }

//   findTabIndex(): number {
//     //kiểm tra xem tab index hiện tại là gì
//     //tại sao phải tìm vì tìm để emit event on open and on close chính xác tới tab cụ thể nhé
//     //ta phải dựa vào tabs list trong accordion cha
//     let index = -1;

//     for (let i = 0; i < this.acAccordion.tabs.length; i++) {

//       if (this.acAccordion.tabs[i] == this) {
//         console.log(index, ' vào đay index');

//         index = i;
//         break;
//       }
//     }


//     return index;
//   }
// }

export interface OutputAccordion {
  id?: string;
  isActive?: boolean;
  idBg?: string;
  idContent?: string;
  idHeaderSelected?: Set<any>
}

export const idSectionGrouped = [
  "buyer-invoice", "seller-invoice"
]

