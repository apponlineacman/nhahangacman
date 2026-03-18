import { IInvoiceCore, Options } from "./invoice-core.interface";
import '../libs/custom-jqueryui/ac_draggable.js';
import '../libs/custom-jqueryui/ac_resizable.js';
import '../libs/custom-jqueryui/ac_resizableTable.js';
import { HttpClient } from "@angular/common/http";
import { firstValueFrom } from "rxjs";
import { inject, Injectable } from "@angular/core";
import { UtilService } from "../../../util.service";
declare var $: any; // Declare jQuery globally

@Injectable({
    providedIn: 'root'
})
export class Invoice implements IInvoiceCore {
    private static instance: Invoice;
    uuid: number = 0;
    activeBlockId: any;
    options: Options;
    private http = inject(HttpClient);
    private utilService = inject(UtilService);

    private constructor(
        options: Options
    ) {
        this.uuid = 0;
        this.activeBlockId = '';
        this.options = $.extend(
            {
                mainBlockClass: '',
                logoId: '',
                iconLogoResizeClass: '',
                iconBgResizeClass: '',
                frameClass: '',
                bgClass: '',
                contentClass: '',
                dataMap: null,
                selector: ''

            },
            options
        );
    }

    public static getInstance(options: Options): Invoice {
        if (!Invoice.instance) {
            Invoice.instance = new Invoice(options);
        }
        return Invoice.instance;
    }

    changeTextLabel(index: any, value: any): void {
        const contentLabel = $(`#${index}`);
        if (contentLabel.length) {
            contentLabel.text(value);
        }
    }

    changeFrame(url: string): void {
        var frameElement = $(this.options.frameClass);

        if (frameElement.length > 0) {
            frameElement.css('--background-frame', `url("${url}")`);
            frameElement.css('--opacity-frame', 1);
        }
    }

    opacityFrame(opacity: any): void {
        var frameElement = $(this.options.frameClass);

        if (frameElement.length > 0) {
            frameElement.css('--opacity-frame', `${opacity}`);
        } else {
            console.error(`Element with class "${this.options.frameClass}" not found.`);
        }
    }

    changeColorFrame(url: string): void {
        var frameElement = $(this.options.frameClass);

        if (frameElement.length > 0) {
            frameElement.css('--background-frame', `url("${url}")`);
        } else {
            console.error(`Element with class "${this.options.frameClass}" not found.`);
        }
    }

    changeBg(url: string): void {
        var bgElement = $(this.options.bgClass);
        if (bgElement.length > 0) {
            bgElement.css('--background-bg', `url("${url}")`);
            bgElement.css('--opacity-bg', 1);
        }
    }

    destroyBg(): void {
        //xóa
        const bgClass = this.options.bgClass;

        $(".boxLarge").css({
            'pointer-events': '',
            'user-select': ''
        })

        $('.bgBox').removeClass('active-bg-color')
        $(bgClass).resizableCustom({
            destroy: true,
            handleSelector: "> .win-size-grip",
        })
    }

    changeColorBg(url: string): void {
        var bgElement = $(this.options.bgClass);

        if (bgElement.length > 0) {
            bgElement.css('--background-bg', `url("${url}")`);
        } else {
            console.error(`Element with class "${this.options.frameClass}" not found.`);
        }
    }

    opacityBg(opacity: any): void {
        var bgElement = $(this.options.bgClass);

        if (bgElement.length > 0) {
            bgElement.css('--opacity-bg', `${opacity}`);
        } else {
            console.error(`Element with class "${this.options.bgClass}" not found.`);
        }
    }

    activeBg(): void {
        const bgClass = this.options.bgClass;
        $(this.options.contentClass).css({
            'pointer-events': 'none',
            'user-select': 'none'
        })
        $(bgClass).addClass('active-bg-color')

        $(bgClass).resizableCustom({
            handleId: 'grip-02',
            handleSelector: "> .win-size-grip",
            isResizeWidth: false,
            isResizeHeight: false,
            isAddHandle: true,
            // aspectRatio: true,
            // isDetal: true,
            isChangeWidthofNextTd: false
        })

        $(bgClass).draggableCustom({
            cursor: 'move',
            onDragStart: function (e: any, $el: any, opt: any) {
                if (
                    $(e.originalEvent.target).hasClass('ui-resizable-handle') ||
                    $(e.originalEvent.target).hasClass('win-size-grip')
                ) {
                    return false;
                } else {
                    return true;
                }
            },
            onDragging: function () {

            },
            onDragEnd: function () {

            }
        })

        $(this.options.iconBgResizeClass).css({
            'display': 'block'
        })
    }

    removeActiveBg(): void {
        const bgClass = this.options.bgClass;
        $(this.options.contentClass).css({
            'pointer-events': '',
            'user-select': ''
        })
        $(bgClass).removeClass('active-bg-color')

        $(bgClass).resizableCustom({ destroy: true })

        $(bgClass).draggableCustom({ destroy: true })
    }

    activeLogo(): void {
        const options = this.options;
        const $acman_image_logo = $(options.logoId);
        const $logo = $acman_image_logo.parent();
        const srcImage = $acman_image_logo.attr('src');

        if ($acman_image_logo.length > 0 && srcImage != '') {
            $acman_image_logo.off('click.logo').on('click.logo', (e: any) => {
                const _this = $(e.currentTarget);
                _this.addClass('active-image-logo')
                $(options.iconLogoResizeClass).css({
                    'display': 'block'
                })
            });

            $logo.resizableCustom({
                handleId: 'grip-01',
                handleSelector: "> .win-size-grip",
                isResizeWidth: false,
                isResizeHeight: false,
                isAddHandle: true,
                isDetal: false,
                isChangeWidthofNextTd: false
            });


            $logo.draggableCustom({
                cursor: 'move',
                onDragStart: function (e: any, $el: any, opt: any) {
                    if (
                        $(e.originalEvent.target).hasClass('ui-resizable-handle') ||
                        $(e.originalEvent.target).hasClass('win-size-grip')
                    ) {

                        return false;
                    } else {
                        return true;
                    }
                },
                onDragging: function () {

                },
                onDragEnd: function () {

                }
            })
        }
    }

    autoClickLogo(): void {
        const options = this.options;
        const $acman_image_logo = $(options.logoId);
        if ($acman_image_logo) {
            $acman_image_logo.trigger('click.logo');
        }
    }

    removeLogoEvent(): void {
        const $acman_image_logo = $(this.options.logoId);

        const $logo = $acman_image_logo.parent();

        $logo.resizableCustom({ destroy: true, handleSelector: "> .win-size-grip", });
        $logo.draggableCustom({ destroy: true });

        $acman_image_logo.off('click.logo');
        $logo.off('click.logo');

        $acman_image_logo.removeClass('active-image-logo')
    }

    changeLogoFromUpload(url: any): void {
        $(this.options.logoId).attr('src', url).show();
        $(this.options.logoId).addClass('active-image-logo')
        $(this.options.iconLogoResizeClass).css({
            'display': 'block'
        })

        const $trelement = $(this.options.mainBlockClass);
        if ($trelement) {
            this.removeLogoEvent();
            this.activeLogo();
            // $trelement.first().click();
            this.autoClickLogo();
        }
    }

    attributeToElement(): void {
        const attributes: { [key: string]: string } = {
            'data-gjs-highlightable': "false",
        };
        // console.log('zo day dkdkdk');
        let selector = $(this.options.selector);



        selector.find(this.options.mainBlockClass).each((index: number, el: any) => {

            for (let attr in attributes) {
                $(el).attr(attr, attributes[attr as keyof typeof attributes]);
                // const tds = $(el).find('td.td-layout').not(':last');;

                const tds = $(el).find('td.td-layout');

                if (tds.length > 1) {
                    tds.each((index: number, item: any) => {
                        $(item).attr(attr, attributes[attr as keyof typeof attributes]);
                    });
                }
            }
        });
    }

    removeAttributeToElement(): void {
        let selector = $(this.options.selector);

        const attributes = [
            'data-gjs-highlightable'
        ];
        selector.find(this.options.mainBlockClass).each((index: number, el: any) => {
            attributes.forEach(attr => {
                $(el).removeAttr(attr);
                const tds = $(el).find('> td');
                if (tds.length > 1) {
                    tds.each((index: number, item: any) => {
                        $(item).removeAttr(attr);
                    });
                }
            });
        });
        $(".background-active").removeClass('background-active')
    }

    attributeToLabel(idsLabel: object): void {
        // Validate input
        if (!idsLabel || typeof idsLabel !== 'object') {
            console.error("Invalid idsLabel input:", idsLabel);
            return;
        }

        const attributes = {
            'data-gjs-highlightable': "false",
            'data-gjs-backgroundable': "false"
        };

        Object.values(idsLabel)
            .flatMap(section => section)
            .forEach(({ elementId }) => {
                // Validate and sanitize the id
                if (!elementId || typeof elementId !== 'string') {
                    console.warn(`Skipping invalid or empty id:`, elementId);
                    return;
                }

                // Escape the id for use in a jQuery selector
                const escapedId = $.escapeSelector(elementId);

                try {
                    // Use jQuery to find the element
                    const observer = new MutationObserver((mutations, obs) => {
                        const $element = $(`#${escapedId}`).parent('div').length
                            ? $(`#${escapedId}`).closest('div')
                            : $(`#${escapedId}`);


                        // Check if the element exists before applying attributes
                        if ($element.length) {
                            $element.attr(attributes);
                            obs.disconnect();
                        }
                    });

                    observer.observe(document.body, { childList: true, subtree: true });


                } catch (error) {
                    console.error(`Error processing id "${elementId}":`, error);
                }
            });
    }

    removeAttributeToLabel(idsLabel: object): void {
        // Validate input
        if (!idsLabel || typeof idsLabel !== 'object') {
            console.error("Invalid idsLabel input:", idsLabel);
            return;
        }

        const attributes = ['data-gjs-highlightable', 'data-gjs-backgroundable'];

        Object.values(idsLabel)
            .flatMap(section => section)
            .forEach(({ id }) => {
                // Validate and sanitize the id
                if (!id || typeof id !== 'string') {
                    console.warn(`Skipping invalid or empty id:`, id);
                    return;
                }

                // Escape the id for use in a jQuery selector
                const escapedId = $.escapeSelector(id);

                try {
                    // Use jQuery to find the element
                    const $element = $(`#${escapedId}`).parent('div').length
                        ? $(`#${escapedId}`).closest('div')
                        : $(`#${escapedId}`);

                    // Check if the element exists before removing attributes
                    if ($element.length) {
                        attributes.forEach(attr => {
                            $element.removeAttr(attr);
                        });
                    } else {
                        console.warn(`Element with id "${id}" not found.`);
                    }
                } catch (error) {
                    console.error(`Error processing id "${id}":`, error);
                }
            });
    }

    clickActiveLabel(key: string): void {
        $(`#${key} .labelNew`).off('click').on('click', (e: any) => {
            const $target = $(e.target);
            const $tdNearest = $target.closest('td');
            if (!$tdNearest.hasClass("content-box")) {
                const id = $target.attr('id')
                this.activeLabel(id);
            }
        })
    }

    unClickActiveLabel(): void {
        $(".labelNew").off('click');

    }

    activeLabel(id: any): void {
        // tìm label ? cách tìm label đó là nhãn dựa theo class ta quy định để làm việc với nó
        this.removeActiveLabel();

        const $label = $(`#${id}`);
        const $tdLabel = $(`td[data-target="${id}"]`);
        const moveIcon = `
           <div class="move-tool">
                <i class="fas fa-arrows-alt icon-move-label" style="font-size: 13px;"></i>
           </div>
        `;
        if ($tdLabel.length > 0) {
            if (!$tdLabel.hasClass('content-box')) {
                $tdLabel.addClass('content-box');
            }
        }
        $label.before(moveIcon);
        this.draggabelLabel(id);

    }

    draggabelLabel(id: string): void {
        var dataId = id;
        const $containment = $(`tr[data-target="${dataId}"]`);

        $(".labelNew").draggable({
            handle: ".icon-move-label",
            axis: "x",
            containment: $containment,
            grid: [5, 0] // Di chuyển theo bước 5px trên trục x, 0 trên trục y
        });
    }

    removeActiveLabel(): void {
        // tìm label ? cách tìm label đó là nhãn dựa theo class ta quy định để làm việc với nó
        const $tdLabel = $(`.content-box`);
        const $moveIcon = $(`.content-box .move-tool`);

        if ($tdLabel.length > 0) {
            if ($tdLabel.hasClass('content-box')) {
                $tdLabel.removeClass('content-box');
            }
            if ($moveIcon.length > 0) {
                $moveIcon.remove();
            }
        }
    }

    activeRow(items: Record<string, { elementId: string }[]>): void {
        const selectedItems = new Set(); // Lưu trữ các mục được chọn
        const _this = this;


        Object.values(items).forEach((section) => {

            if (!section) {
                return;
            }
            section.forEach(({ elementId }) => {
                let id = elementId;
                if (!id || typeof id !== 'string') return;


                const $item = $(`#${id}`).parent('div').length
                    ? $(`#${id}`).parent('div')
                    : $(`#${id}`);


                $item.off('click').on('click', function (e: any) {

                    _this.removeActiveLabel();
                    const isActive = $item.attr('data-gjs-highlightable') === 'true'
                        && $item.attr('data-gjs-backgroundable') === 'true';

                    if (e.ctrlKey) {
                        // If Ctrl is held down, toggle selection
                        if (isActive) {
                            // Deselect item if already selected
                            $item.attr({
                                'data-gjs-highlightable': 'false',
                                'data-gjs-backgroundable': 'false'
                            }).removeClass('activeText');
                            selectedItems.delete(id);
                        } else {
                            // Select item
                            $item.attr({
                                'data-gjs-highlightable': 'true',
                                'data-gjs-backgroundable': 'true'
                            }).addClass('activeText');
                            selectedItems.add(id);
                        }
                    } else {
                        if (!isActive) {
                            // If Ctrl isn't held, deselect all other items except the clicked one
                            $('div[data-gjs-highlightable="true"], font[data-gjs-backgroundable="true"]')
                                .attr({
                                    'data-gjs-backgroundable': 'false',
                                    'data-gjs-highlightable': 'false'
                                })
                                .removeClass('activeText');

                            $item.attr({
                                'data-gjs-highlightable': 'true',
                                'data-gjs-backgroundable': 'true'
                            }).addClass('activeText');


                            selectedItems.clear();
                            selectedItems.add(id);
                        }
                    }
                });
            });
        });
    }

    activeRowByAccordion(id: string): void {
        // const firstItem = [...id][0];
        // const firstPart = firstItem.split('-')[0];

        const selectedItems = new Set(); // Lưu trữ các mục được chọn
        const _this = this;

        // if (!firstPart || typeof firstPart !== 'string') return;

        const $item = $(`#${id}`).parent('div').length
            ? $(`#${id}`).parent('div')
            : $(`#${id}`);


        _this.removeActiveLabel();

        $('div[data-gjs-highlightable="true"], font[data-gjs-backgroundable="true"]')
            .attr({
                'data-gjs-backgroundable': 'false',
                'data-gjs-highlightable': 'false'
            })
            .removeClass('activeText');

        $item.attr({
            'data-gjs-highlightable': 'true',
            'data-gjs-backgroundable': 'true'
        }).addClass('activeText');
        selectedItems.clear();
        selectedItems.add(id);
    }

    removeAllEventsAndActiveRows(isRemoveEvent: boolean): void {
        $('div[data-gjs-highlightable="true"], font[data-gjs-backgroundable="true"]')
            .attr({
                'data-gjs-highlightable': 'false',
                'data-gjs-backgroundable': 'false'
            })
            .removeClass('activeText');
        if (isRemoveEvent == true) {
            $('div[data-gjs-highlightable="false"], font[data-gjs-backgroundable="false"], font.content-row').off('click'); // Removes all event listeners
            this.unClickActiveLabel();
        }
    }

    activeBlock(): void {
        const _this = this;
        var options = this.options
        $(this.options.mainBlockClass).off("click").on("click", (e: any) => {
            e.preventDefault();
            const blockElement = $(e.currentTarget);

            if (!blockElement.hasClass("background-active")) {
                const check = blockElement.find(options.logoId);
                if (check.length <= 0) {
                    $(options.logoId).removeClass('active-image-logo')
                    $(options.iconLogoResizeClass).css({
                        'display': 'none'
                    })
                }

                // // Xóa lớp và thuộc tính trên các phần tử khác
                $(options.mainBlockClass).not(blockElement)
                    .removeClass("background-active")
                    .attr("data-gjs-highlightable", "false")
                    .find('td[data-gjs-highlightable]')
                    .attr("data-gjs-highlightable", "false");
                $('div[data-gjs-highlightable="true"], font[data-gjs-backgroundable="true"]').attr('data-gjs-backgroundable', 'false').attr('data-gjs-highlightable', 'false').removeClass('activeText');
                _this.removeActiveLabel();
                // Thêm lớp và thuộc tính cho phần tử hiện tại
                blockElement.addClass("background-active").attr("data-gjs-highlightable", "true");
                blockElement.find('td[data-gjs-highlightable]').attr("data-gjs-highlightable", "true");
            }
        });
        this.activeLogo()
        // this.activeResizeCol()
    }

    findActiveBlockByAccordion(idAccordion: any): string {
        const keySections = {
            header: {
                id: "headerInvoice",
                selector: "#headerInvoice .row-content",
            },
            seller: {
                id: "sellerInvoice",
                selector: "#sellerInvoice .row-content",
                table: "#tableSeller"
            },
            buyer: {
                id: "buyerInvoice",
                selector: "#buyerInvoice .row-content",
                table: "#tableBuyer"
            },
            goods: {
                id: "goodsInvoice",
                selector: "#goodsInvoice .row-content",
            },
            payments: {
                id: "infoPayment",
                selector: "#infoPayment .row-content",
            },
            signatures: {
                id: "signatureInvoice",
                selector: "#signatureInvoice .row-content",
            },
            footer: {
                id: "footerInvoice",
                selector: "#footerInvoice .row-content",
            },
        };

        switch (idAccordion) {
            case 'header-invoice':
                return keySections.header.id;
            case 'seller-invoice':
                return keySections.seller.id;
            case 'buyer-invoice':
                return keySections.buyer.id;
            case 'good-invoice':
                return keySections.goods.id;
            case 'info-invoice':
                return keySections.payments.id;
            case 'sign-invoice':
                return keySections.signatures.id;
            case 'footer-invoice':
                return keySections.footer.id;
            default:
                return '';
        }
    }

    activeSpecificBlock(idActiveBlock: any): void {

        const options = this.options;
        const blockElement = $(`#${idActiveBlock}`);

        if (!blockElement.hasClass("background-active")) {
            // Kiểm tra khối có chứa logo không
            const check = blockElement.find(options.logoId);
            if (check.length <= 0) {
                $(options.logoId).removeClass('active-image-logo');
                $(options.iconLogoResizeClass).css({
                    display: 'none'
                });
            }

            // Xóa trạng thái active khỏi các khối khác
            $(options.mainBlockClass)
                .not(blockElement)
                .removeClass("background-active")
                .attr("data-gjs-highlightable", "false")
                .find('td[data-gjs-highlightable]')
                .attr("data-gjs-highlightable", "false");

            $('div[data-gjs-highlightable="true"], font[data-gjs-backgroundable="true"]')
                .attr('data-gjs-backgroundable', 'false')
                .attr('data-gjs-highlightable', 'false')
                .removeClass('activeText');

            this.removeActiveLabel();

            if (this.activeBlockId != "infoPayment") {
                this.removeActiveResizeCol(this.activeBlockId);
            }
            if (this.activeBlockId == "infoPayment") {
                this.removeResizeColJquery(this.activeBlockId);
            }

            // Đặt trạng thái active cho khối hiện tại
            blockElement
                .addClass("background-active")
                .attr("data-gjs-highlightable", "true")
                .find('td[data-gjs-highlightable]')
                .attr("data-gjs-highlightable", "true");


        }
    }

    activeBlockByAccordion(idAccordion: any, isFindActiveBlock?: boolean, isNeedToActiveResize: boolean = true): void {
        var idActiveBlock = '';
        if (!isFindActiveBlock) {
            idActiveBlock = this.findActiveBlockByAccordion(idAccordion);
        } else {
            idActiveBlock = idAccordion;
        }

        this.activeSpecificBlock(idActiveBlock);

        if (idActiveBlock == "infoPayment") {
            this.activeResizeColJquery(idActiveBlock);
        }

        if (idActiveBlock != "infoPayment") {
            if (isNeedToActiveResize) {
                this.activeResizeCol(idActiveBlock)
            }
            // this.activeResizeColJquery(idActiveBlock);
        }
        this.activeBlockId = idActiveBlock;
    }

    removeActiveBlock(): void {
        var options = this.options

        $(options.mainBlockClass)
            .removeClass("background-active")
            .attr("data-gjs-highlightable", "false")
            .find('td[data-gjs-highlightable]')
            .attr("data-gjs-highlightable", "false");
        $('div[data-gjs-highlightable="true"], font[data-gjs-backgroundable="true"]').attr('data-gjs-backgroundable', 'false').attr('data-gjs-highlightable', 'false').removeClass('activeText');
        this.removeActiveLabel();
        if (this.activeBlockId == "infoPayment") {
            this.removeResizeColJquery(this.activeBlockId)
            this.activeBlockId = '';
        }
        else {
            this.removeActiveResizeCol(this.activeBlockId);
        }
    }

    activeResizeCol(scope: any): void {
        if (scope) {
            const $td = $(`#${scope} td[data-gjs-highlightable]`).not(":last");

            if ($td.length > 0) {
                $td.resizableTableColumns({
                    isResizeWidth: false,
                    isResizeHeight: false,
                    isChangeWidthofNextTd: true,
                })
            }
        }
    }

    removeActiveResizeCol(scope?: any): void {
        if (scope) {
            const $td = $(`#${scope} td[data-gjs-highlightable="false"]`).not(":last");

            if ($td.length > 0) {

                $td.resizableTableColumns({ destroy: true });
            }
        }
    }

    activeResizeColJquery(id: any): void {
        if (id != null) {
            const $td = $(`#${id} td[data-gjs-highlightable]`).not(":last");
            const $firstFourTd = $td.slice(0, 4);

            if ($td.length > 0) {
                // $td.each( (index:any, e:any)=> {
                //     $(e.currentTarget).resizable({
                //         handles: 'e',  // Resizing from the right edge
                //         // minWidth: 50,  // Set a minimum width for columns
                //         // maxWidth: 500, // Set a maximum width for columns
                //         resize: function (event:any, ui:any) {
                //             $(this).width(ui.size.width);
                //         }
                //     });
                // });
                $firstFourTd.resizableTableColumns({
                    isResizeWidth: false,
                    isResizeHeight: false,
                    isChangeWidthofNextTd: true
                })
            }
        }

    }

    removeResizeColJquery(scope: any): void {
        const $td = $(`#${scope} td[data-gjs-highlightable]`);
        if ($td.length > 0) {
            $td.each(function (index: any) {
                // $(this).resizable('destroy');
                $td.resizableTableColumns({ destroy: true });
            });
        }
    }

    removeResizeTd(tdId: any): void {
        //phải biết được là đang xóa những td nào đó
        // let index = 0;
        tdId.forEach((id: any) => {
            // if (index > 0 && index % 2 != 0) {
            //     index++;
            //     return;
            // }
            const $td = $(`td[data-target="${id}"]`);
            $td.removeAttr('data-gjs-highlightable data-gjs-backgroundable');
            if ($td.hasClass("resizable")) {
                $td.resizableTableColumns({ destroy: true });
            }
            // index++;
        })
    }

    addResizeToTable(): void {
        function addAttr(elements: any) {
            // Define attributes to add
            const attributes = {
                'data-gjs-highlightable': "false",
                'data-gjs-backgroundable': "false"
            };

            // Loop through each element and add attributes
            elements.each((index: any, item: any) => {
                try {
                    // Wrap DOM element in jQuery
                    const $element = $(item);

                    // Add attributes
                    for (const [key, value] of Object.entries(attributes)) {
                        $element.attr(key, value);
                    }
                } catch (error) {
                    console.error(`Error processing element at index ${index}:`, error);
                }
            });
        }

        // Select all `td` elements within `#theadGoods`
        const tableThead = $("#theadGoods td");
        const tableInfor = $("#infoPayment td");
        // Pass the jQuery collection to `addAttr`
        addAttr(tableThead);
        addAttr(tableInfor);

        // this.activeResizeColJquery();
        // this.activeResizeCol();
    }

    removeResizeToTable(): void {
        function removeAttr(elements: any) {
            // Define attributes to add
            const attributes = {
                'data-gjs-highlightable': "false",
                'data-gjs-backgroundable': "false"
            };

            // Loop through each element and add attributes
            elements.each((index: any, item: any) => {
                try {
                    // Wrap DOM element in jQuery
                    const $element = $(item);

                    // Add attributes
                    for (const [key, value] of Object.entries(attributes)) {
                        $element.removeAttr(key);
                    }
                } catch (error) {
                    console.error(`Error processing element at index ${index}:`, error);
                }
            });
        }

        // Select all `td` elements within `#theadGoods`
        const tableThead = $("#theadGoods td");
        const tableInfor = $("#infoPayment td");
        // Pass the jQuery collection to `addAttr`
        removeAttr(tableThead);
        removeAttr(tableInfor);

    }

    addResizeToTd(): void {
        function splitIds(input: string) {
            // Sử dụng biểu thức chính quy để khớp với các chuỗi `iv_lb_*`
            const ids = input.match(/iv_lb_\d+/g);
            return ids || []; // Trả về mảng khớp, hoặc mảng rỗng nếu không tìm thấy
        }
        function addAttr(data: Array<string>) {
            const attributes = {
                'data-gjs-highlightable': "false",
                'data-gjs-backgroundable': "false"
            };
            let index = 0;

            data.forEach(item => {
                //nếu ischeck đúng là website [1,2,3(website)] 0 1 2 3
                if (index > 0 && index % 2 != 0) {
                    index++;
                    return;
                }
                // Escape the id for use in a jQuery selector
                const escapedId = $.escapeSelector(item);


                try {
                    // Use jQuery to find the element
                    const $element = $(`td[data-target="${escapedId}"]`).length
                        ? $(`td[data-target="${escapedId}"]`)
                        : null;

                    if ($element != null) {
                        $element.attr(attributes);
                    } else {
                        console.warn(`Element with id "${item}" not found.`);
                    }
                    index++;
                } catch (error) {
                    console.error(`Error processing id "${item}":`, error);
                }
            });
        }
        const sellers = $("#tableSeller tr[data-target*='+']");
        const buyers = $("#tableBuyer tr[data-target*='+']");

        let idWebsite = "iv_lb_31"
        sellers.each((index: number, element: any) => {
            let target = $(element).data("target");
            // let isContainWebsite = target.
            if (target.includes(idWebsite)) {
                target = target.replace(idWebsite, idWebsite + "-" + "iv_lb_000");
            }

            if (target) {
                const ids = splitIds(target);
                addAttr(ids);
            }
        });

        buyers.each((index: number, element: any) => {
            const target = $(element).data("target");
            if (target) {
                const ids = splitIds(target);
                addAttr(ids);
            }
        });
        // this.activeResizeCol();
    }

    addResizeToSpecificTd(ids: any): void {
        const attributes = {
            'data-gjs-highlightable': "true",
            'data-gjs-backgroundable': "false"
        };
        // let index = 0;
        if (ids.length > 0) {
            ids.forEach((item: any) => {

                // Escape the id for use in a jQuery selector
                const escapedId = $.escapeSelector(item);

                try {
                    // Use jQuery to find the element
                    const $element = $(`td[data-target="${escapedId}"]`).length
                        ? $(`td[data-target="${escapedId}"]`)
                        : null;

                    if ($element != null) {
                        $element.attr(attributes);

                        $element.resizableTableColumns({
                            isResizeWidth: false,
                            isResizeHeight: false,
                            isChangeWidthofNextTd: true,
                        })
                    } else {
                        console.warn(`Element with id "${item}" not found.`);
                    }
                    // index++;
                } catch (error) {
                    console.error(`Error processing id "${item}":`, error);
                }
            });
            // this.removeActiveResizeCol(this.activeBlockId)
            // this.activeResizeCol(this.activeBlockId);
        }

    }

    removeResizeToTd(): void {
        function splitIds(input: string) {
            // Match all ids like `iv_lb_*` using a regex
            const ids = input.match(/iv_lb_\d+/g);
            return ids || []; // Return matched ids or an empty array if no matches
        }

        function removeAttr(data: Array<string>) {
            const attributes = ['data-gjs-highlightable', 'data-gjs-backgroundable'];
            let index = 0;

            data.forEach(item => {
                // Skip every second odd index
                if (index > 0 && index % 2 !== 0) {
                    index++;
                    return;
                }

                const escapedId = $.escapeSelector(item);

                try {
                    // Select `td` elements with `data-target` matching the escaped ID
                    const $element = $(`td[data-target="${escapedId}"]`);

                    if ($element.length) {
                        // Remove each attribute
                        attributes.forEach(attr => $element.removeAttr(attr));
                    } else {
                        console.warn(`Element with id "${item}" not found.`);
                    }

                    index++;
                } catch (error) {
                    console.error(`Error processing id "${item}":`, error);
                }
            });
        }

        const sellers = $("#tableSeller tr[data-target*='+']");
        const buyers = $("#tableBuyer tr[data-target*='+']");

        function processRows(rows: JQuery<HTMLElement>): void {
            rows.each(function () {
                const $row = $(this); // Ensure the current element is wrapped in jQuery
                const dataTarget = $row.data('target') as string | undefined; // Explicitly type `data-target`

                if (dataTarget) {
                    const ids = splitIds(dataTarget); // Ensure `splitIds` is a properly defined function
                    removeAttr(ids); // Ensure `removeAttr` is defined and accepts the correct argument
                }
            });
        }


        // Process sellers and buyers
        processRows(sellers);
        processRows(buyers);

        this.removeActiveResizeCol();
    }

    async displayToView(
        xmlFileName: string,
        xslFileName: string,
        idoutput: string,
        callback1: (idHidden: any) => void,
        callback?: () => void,
    ): Promise<void> {
        try {

            function getIdHidden(xmlDoc:any) {
                const hiddenIds = new Set();
       
                const styleTag: any = xmlDoc.querySelector('style');

                const styleContent = styleTag.textContent || styleTag.innerText;

                // Kiểm tra xem có comment <!-- section new styles --> trong nội dung của thẻ <style> không
                const commentIndex = styleContent.indexOf('/* section new styles */');

                if (commentIndex !== -1) {
                    
                    // Nếu tìm thấy comment, lấy nội dung sau comment
                    const contentAfterComment = styleContent.substring(commentIndex);

                    if (contentAfterComment != undefined || contentAfterComment != null) {


                        // Lọc toàn bộ rule CSS trong phần sau comment
                        const rules = contentAfterComment.split('}');

                        rules.forEach((rule: any) => {
                            if (
                                rule.includes('display: none') &&
                                /font/i.test(rule) // chỉ xét các rule có chứa "font"
                            ) {
                                // Tìm tất cả các ID, class, hoặc tag trong selector (phần trước dấu '{')
                                const selectorPart = rule.split('{')[0];

                                // Tách từng selector riêng biệt (ví dụ: .font-hide, #font-1, font[style], etc.)
                                const selectors = selectorPart.split(',');

                                selectors.forEach((sel: any) => {
                                    const trimmed = sel.trim();

                                    // Tìm các ID kiểu #id
                                    const idMatch = trimmed.match(/#([\w-]+)/);
                                    if (idMatch) {
                                        hiddenIds.add(idMatch[1]);
                                    }

                                    // Tìm các class kiểu .class-name
                                    const classMatch = trimmed.match(/\.([\w-]+)/);
                                    if (classMatch) {
                                        hiddenIds.add(classMatch[1]);
                                    }

                                    // Nếu là tag name là 'font'
                                    if (/^font\b/i.test(trimmed)) {
                                        const fontIdMatch = trimmed.match(/^font#([\w-]+)/i);


                                        if (fontIdMatch) {
                                            const fullId = fontIdMatch[1]; // ví dụ: "iv_lb_01"

                                            hiddenIds.add(fullId); // push nguyên ID vào set
                                        }
                                    }
                                });
                            }
                        });

                        if (hiddenIds.size == 0) {
                            return []; // Resolve with an empty array if no hidden IDs
                        } else {
                            return Array.from(hiddenIds); // Resolve with the found hidden IDs
                        }

                    }
                }
                return [];
            }

            // Load both XML and XSL concurrently
            const [xml, xsl] = await Promise.all([
                this._loadXmlFile(xmlFileName),
                this._loadXmlFile(xslFileName),
            ]);

            if (!xml || !xsl) {
                console.error('Error loading XML or XSL file.');
                return;
            }

            if (typeof XSLTProcessor === 'undefined') {
                console.error('XSLTProcessor is not supported by your browser.');
                return;
            }

            const xsltProcessor = new XSLTProcessor();
            xsltProcessor.importStylesheet(xsl);

            const resultFragment = xsltProcessor.transformToFragment(xml, document);
            if (!resultFragment) {
                console.error('XSLT transformation failed.');
                return;
            }

            const outputEl = document.getElementById(idoutput);
            if (!outputEl) {
                console.error(`Element with id "${idoutput}" not found.`);
                return;
            }
            console.time('append');
            outputEl.innerHTML = ''; // Clear old content before appending
            outputEl.appendChild(resultFragment);
            console.timeEnd('append');

            const idHidden = getIdHidden(xsl);
            callback1(idHidden)
        
            // Wait for DOM to render before triggering callback
            requestAnimationFrame(() => callback?.());
        } catch (error) {
            console.error('Error in displayToView:', error);
        }
    }

    private async _loadXmlFile(fileName: string): Promise<Document | null> {
        try {
            const headers = this.utilService.getAuthHeaders();
            const response = await firstValueFrom(
                this.http.get(fileName, { responseType: 'text', headers })
            );
            
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(response, 'text/xml');

            if (xmlDoc.querySelector('parsererror')) {
                console.error('Invalid XML format in file:', fileName);
                return null;
            }
            

            return xmlDoc;
        } catch (error) {
            console.error(`Error loading XML file "${fileName}":`, error);
            return null;
        }
    }



    // async displayToView(xmlFileName: string, xslFileName: string, idoutput: string, callback?: () => void): Promise<void> {
    //     try {
    //         // Load XML and XSL asynchronously
    //         const xmlPromise = this._loadXmlFile(xmlFileName);
    //         const xslPromise = this._loadXmlFile(xslFileName);

    //         const [xml, xsl] = await Promise.all([xmlPromise, xslPromise]);

    //         if (xml && xsl) {
    //             if (typeof XSLTProcessor !== 'undefined') {
    //                 const xsltProcessor = new XSLTProcessor();
    //                 xsltProcessor.importStylesheet(xsl);
    //                 const resultDocument = xsltProcessor.transformToFragment(xml, document);

    //                 if (resultDocument) {
    //                     $(`#${idoutput}`).append(resultDocument);
    //                     // Gọi callback sau khi DOM được cập nhật
    //                     callback?.(); // gọi nếu callback tồn tại
    //                 } else {
    //                     console.error('XSLT transformation failed.');
    //                 }
    //             } else {
    //                 console.error('XSLTProcessor is not supported by your browser.');
    //             }
    //         } else {
    //             console.error('Error loading XML or XSL file.');
    //         }
    //     } catch (error) {
    //         console.error('Error in displayToView:', error);
    //     }
    // }

    // private async _loadXmlFile(fileName: string): Promise<Document | null> {
    //     try {
    //         const headers = this.utilService.getAuthHeaders();
    //         const response = await firstValueFrom(
    //             this.http.get(fileName, { responseType: 'text', headers })
    //         );

    //         // Ensure proper XML parsing
    //         const parser = new DOMParser();
    //         const xmlDoc = parser.parseFromString(response, 'text/xml'); // Change 'application/xml' to 'text/xml'

    //         // Check for XML parsing errors
    //         if (xmlDoc.querySelector('parsererror')) {
    //             throw new Error('Invalid XML format');
    //         }

    //         return xmlDoc;
    //     } catch (error) {
    //         console.error('Error loading XML:', error);
    //         return null;
    //     }
    // }
};


