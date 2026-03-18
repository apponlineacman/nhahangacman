import { CustomData, IAccordion, Options } from "./interfaces/accordion";
import $ from "jquery";

export class Accordion implements IAccordion {
  private $accordion: any;
  private selector: string;
  private uuid: number = 0;
  private customData: CustomData = {
    header: '',
    content: '',
    titleMain: ''
  };
  private previousHeader: any;
  private headers: any;
  active: any;
  private eventNamespace: string;
  private selectedItems: Set<any> = new Set();
  private selectedCard: Set<any> = new Set();
  private selectedItemEditor: Set<any> = new Set();
  selected: any;
  options: Options;


  constructor(selector: string, options: object = {}) {
    this.$accordion = $(selector);
    this.selector = selector

    this.eventNamespace = this.selector.slice(1) + this.uuid++;

    this.options = $.extend(
      {
        multiExpand: false,
        animationSpeed: 400,
        handleClass: '',
        contentClass: '',
        hoverable: true,
        siblingToLocateIconClass: '',
        isIconBefore: false,
        isOpenOneItemDefault: true,
        positionActive: -1,
        isSelectMore: false,
        collapsible: false,
        isCloseAccordionNested: false,
        parent: '',
        callBack: () => { },
        selectedItem: () => { },
        selectedItemEditor: () => { }
      },
      options
    );

    this.init();
  }

  private init() {
    this.loadData();
    this.loadPlugin();
  }

  private loadData(): void {
    this.customData.header = this.selector + " " + `.${this.options.handleClass}`
    this.customData.content = this.selector + " " + `.${this.options.contentClass}`
    this.customData.titleMain = `.${this.options.siblingToLocateIconClass}`
  }

  private loadPlugin(): void {
    this.addIconToLabel()

    $(this.customData.content).css('display', 'none')

    $(this.customData.header).addClass('ui-accordion-header-collapsed')

    this.headers = $(this.customData.header)

    this.setupEvents()

    if (this.options.isOpenOneItemDefault) {
      $(this.customData.header).eq(this.options.positionActive).click();
    }
  }

  private setupEvents(event?: Event) {
    this.off(this.headers, 'click. mouseenter. mouseleave.');
    this.click();
    this.hover();
  }

  click(): void {
    var instance = 'click.' + this.eventNamespace;

    this.$accordion.on(instance, `.${this.options.handleClass}`,
      (e: any) => {
        e.stopPropagation();
        const $header = $(e.currentTarget);
        const isCtrlPressed = e.ctrlKey;
        const $parentElement = $header.parent().length ? $header.parent() : null;
        const dataId = ($parentElement != null) ? $parentElement.data('id') : '';
        const attrId = ($parentElement != null) ? $parentElement.attr('id') : '';

        const $content = $header.next(`.${this.options.contentClass}`);


        
        /**
         * tư duy là như sau nếu như mà 
         * click vào item đầu tiên mà click vào các item tiếp theo sẽ active nó lên
         */
        if (this.options.isSelectMore && isCtrlPressed) {
          // Toggle selection for Ctrl + Click
          if ($header.hasClass('ui-accordion-header-active') && !$content.is(':visible')) {
            $header.removeClass('ui-accordion-header-active group-item');
            this.selectedItems.delete(dataId);
          } else {
            $header.addClass('ui-accordion-header-active group-item');
            this.selectedItems.add(dataId);
          }
        }
        if (!isCtrlPressed) {
          if ($header.hasClass('group-item')) {
            //this.closeOneItem(this.previousHeader.next(`.${this.options.contentClass}`));
            this.closeAll();

            $('.group-item').removeClass('group-item');

            this.hover(this.previousHeader)
            this.handleResetHeader()

            $header.addClass("ui-accordion-header-active")
              .removeClass('ui-accordion-header-collapsed')

            $content.addClass('ui-accordion-content-active')

            this.open($content, this.options.animationSpeed);
            $header.off('mouseenter')

            this.previousHeader = $header;
            this.selectedItems = new Set();
            this.selectedItems.add(dataId);
          } else {

            var collapsing = $header.hasClass('ui-accordion-header-active') && this.options.collapsible,
              toHide = collapsing ? $content : null,
              toShow = collapsing ? null : $content,
              previouseHeader = collapsing ? $header : this.previousHeader
              ;

            if (!this.options.multiExpand) {
              this.closeAll();
            }

            this.hover(previouseHeader);
            this.handleResetHeader()

            if (toHide != null) {
              $header.removeClass("ui-accordion-header-active")
                .addClass('ui-accordion-header-collapsed')

              $content.removeClass('ui-accordion-content-active')

              this.close(toHide, this.options.animationSpeed);
              this.previousHeader = $header;
              this.selectedItems = new Set();
              this.selectedCard = new Set();
              this.selectedItemEditor = new Set();

              this.selectedItems.delete(dataId);
              this.selectedCard.delete(attrId)
              this.selectedItemEditor.delete(dataId)

            }

            if (toShow != null) {
              $header.addClass("ui-accordion-header-active")
                .removeClass('ui-accordion-header-collapsed')
                // .removeClass('ui-state-hover')
              $content.addClass('ui-accordion-content-active')

              this.open($content, this.options.animationSpeed);
              $header.off('mouseenter')

              this.previousHeader = $header;
              this.selectedItems = new Set();
              this.selectedCard = new Set();
              this.selectedItemEditor = new Set();
              this.selectedItems.add(dataId);
              this.selectedCard.add(attrId)
              this.selectedItemEditor.add(dataId)
            }
          }
        }

        if (typeof this.options.callBack === 'function') {
          this.options.callBack(this.selectedItems);
        }

        if (typeof this.options.selectedItem == 'function') {
          this.options.selectedItem(this.selectedCard)
        }
        if (typeof this.options.selectedItemEditor == 'function') {
          this.options.selectedItemEditor(this.selectedItemEditor)
        }
      }
    );
  }

  close($content: JQuery<HTMLElement>, speed: number): void {
    $content
      .stop()
      .attr('aria-expanded', 'false')
      .animate(
        { height: 'hide' },
        {
          duration: speed,
          easing: 'linear',
          complete: function () {
            $content.css({ height: '', overflow: '', display: 'none' });
          }
        }
      );
  }

  closeOne($content: JQuery<HTMLElement>): void {
    if (this.previousHeader != null && $content.is(':visible')) {
      this.close(this.previousHeader.next(`.${this.options.contentClass}`), this.options.animationSpeed)
      this.previousHeader.addClass('ui-accordion-header-collapsed')
    }
  }

  hover($element?: JQuery<HTMLElement>): void {
    const applyHoverEffect = ($el: JQuery<HTMLElement>) => {
      $el.on('mouseenter' + '.' + this.eventNamespace, function () {
        $(this).addClass('ui-state-hover');
      }).on('mouseleave' + '.' + this.eventNamespace, function () {
        $(this).removeClass('ui-state-hover');
      });
    };

    if ($element && $element.length > 0) {
      applyHoverEffect($element);
    } else {
      this.headers.each((_: any, element: any) => {
        applyHoverEffect($(element)); // `element` is of type HTMLElement
      });
    }
  }

  open($content: JQuery<HTMLElement>, speed: number): void {
    $content
      .stop()
      .attr('aria-expanded', 'true')
      .animate(
        { height: 'show' },
        {
          duration: speed,
          easing: 'linear',
          complete: function () {
            $content.css({ height: '', overflow: '', display: 'block' });
          }
        }
      );
  }

  closeAll(): void {
    if (this.options.isCloseAccordionNested) {
      this.$accordion.find(`.${this.options.contentClass}`).each((_: any, el: any) => {
        this.close($(el), this.options.animationSpeed);
      });
    } else {
      this.$accordion.children(`.${this.options.parent}`).find(` > .${this.options.contentClass}`).each((_:any, el:any) => {
        this.close($(el), this.options.animationSpeed);
      });
    }

    this.$accordion.find(`.${this.options.handleClass}`).each((_: any, el: any) => {
      $(el).addClass('ui-accordion-header-collapsed')
    });
  }


  private off(element: any, eventName: string) {
    eventName = (eventName || "").split(" ").join(this.eventNamespace + " ") +
      this.eventNamespace;

    element.off(eventName);
  }

  private addIconToLabel() {
    var icon = `<i class="pi pi-angle-left" ></i>`
    const $isCheck = $(this.customData.header).find(this.customData.titleMain);

    if ($isCheck.length > 0) {
      if (this.options.isIconBefore && !$isCheck.prev('i').length) {
        $isCheck.before(icon)
      } else if (!$isCheck.next('i').length) {
        $isCheck.after(icon)
      }
    }
  }

  private handleResetHeader() {
    if (this.options.isCloseAccordionNested) {
      $(`${this.customData.header}`).removeClass('ui-accordion-header-active');
    } else {
      $(`${this.selector} > .${this.options.parent}  > .${this.options.handleClass}`).removeClass('ui-accordion-header-active');
    }

    $(`${this.customData.titleMain}`).next('i')
      .addClass('pi pi-angle-left')
      // .removeClass('pi pi-angle-up icon-down');

    $(`${this.customData.content}`).removeClass('ui-accordion-content-active')
  }

};

