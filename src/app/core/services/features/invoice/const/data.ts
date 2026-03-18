import { Background, Frame, InvoiceCategory, InvoiceObject } from "../interfaces/invoice-editor.interface";

export const idHidden = [
    // 'iv_lb_19',
    'iv_lb_62',
    'iv_lb_64',
    'iv_lb_66',
    'iv_lb_74',
    'iv_lb_76',
    'iv_lb_86',
    // 'iv_lb_97',
    'iv_lb_93',
    // 'iv_lb_94',
    'iv_lb_101',
    'iv_lb_103',
    'iv_lb_105',
    'iv_lb_102',
];
export const idVisible = [
    'iv_lb_01',
    'iv_lb_13',
    'iv_lb_15',
    'iv_lb_17',
    'iv_lb_32',
    'iv_lb_48',
    'iv_lb_68',
    'iv_lb_88',
    'iv_lb_99',
];


export const selectedTitle = [
    'header-invoice', 'seller-invoice', 'buyer-invoice',
    'good-invoice', 'info-invoice', 'sign-invoice', 'footer-invoice'
];

export class DataFake {
    invoices: any = null;
    categories: any = null;
    frames: any;
    bgs: any;
    private static instance: any;

    constructor() {
        this.invoices = null;
        this.categories = null;
        this.frames = null,
        this.bgs = null;
    }
    public static getInstance(): DataFake {
        if (!DataFake.instance) {
            DataFake.instance = new DataFake();
        }

        return DataFake.instance;
    }

    public getInvoices(): Array<InvoiceObject> {
        if (this.invoices === null) {
            this.invoices = this.loadInvoices();
        }
        return this.invoices;
    }

    /**
     * Private method to load invoices data when needed.
     */
    private loadInvoices(): Array<InvoiceObject> {
        return [
            { categoryId: 1, id: 1, xmlUrl: '../../../../../assets/mau/mau/mau01/hoadon.xml', xslUrl: '../../../../../assets/mau/mau/template/layout1.xsl', name: 'Loai 1 GTGT', imageUrl: '' },
            { categoryId: 1, id: 2, xmlUrl: '../../../../../assets/mau/mau/mau01/hoadon.xml', xslUrl: '../../../../../assets/mau/mau/template/layout2.xsl', name: 'Loai 2 GTGT', imageUrl: '' },
            { categoryId: 1, id: 3, xmlUrl: '../../../../../assets/mau/mau/mau01/hoadon.xml', xslUrl: '../../../../../assets/mau/mau/template/layout3.xsl', name: 'Loai 3 GTGT', imageUrl: '' },
            { categoryId: 2, id: 4, xmlUrl: '../../../../../assets/mau/mau/mau01/hoadon.xml', xslUrl: '../../../../../assets/mau/mau/template/layout1.xsl', name: 'Loai 1 BH', imageUrl: '' },
            { categoryId: 2, id: 5, xmlUrl: '../../../../../assets/mau/mau/mau01/hoadon.xml', xslUrl: '../../../../../assets/mau/mau/template/layout2.xsl', name: 'Loai 2 BH', imageUrl: '' },
            { categoryId: 2, id: 6, xmlUrl: '../../../../../assets/mau/mau/mau01/hoadon.xml', xslUrl: '../../../../../assets/mau/mau/template/layout3.xsl', name: 'Loai 3 BH', imageUrl: '' },

            //xml tra cứu cơ
            { categoryId: 1, id: 10, xmlUrl: '../../../../../assets/mau/mau/mau01/xmlTraCuu.xml', xslUrl: '../../../../../assets/mau/mau/mau01/custom_invoice_template-1.xsl', name: 'Mẫu 021', imageUrl: '../../../../../assets/images/mau1.png' },

            //demo1
            { categoryId: 1, id: 14, xmlUrl: '../../../../../assets/mau/mau/mau01/xmlTraCuu.xml', xslUrl: '../../../../../assets/mau/mau/mau01/custom_invoice_template-1.xsl', name: 'Mẫu 021', imageUrl: '../../../../../assets/images/mau1.png' },
        ];
    }

    /**
     * Getter for categories, lazily loads data if not already initialized.
     */
    public getCategories(): Array<InvoiceCategory> {
        if (this.categories === null) {
            this.categories = this.loadCategories();
        }
        return this.categories;
    }

    /**
     * Private method to load categories data when needed.
     */
    private loadCategories(): Array<InvoiceCategory> {
        return [
            { id: 1, name: 'Gía trị gia tăng' },
            { id: 2, name: 'Bán hàng' }
        ];
    }

    /**
     * Getter for frames, lazily loads data if not already initialized.
     */
    public getFrames(): Array<Frame> {
        if (this.frames === null) {
            this.frames = this.loadFrames();
        }
        return this.frames;
    }

    /**
     * Private method to load frames data when needed.
     */
    private loadFrames(): Array<Frame> {
        return [
            { id: 8, name: "Frame 05", url: '../../../../../assets/images/frame/f8.png', type: '1' },
            { id: 10, name: "Frame 05", url: '../../../../../assets/images/frame/f10.png', type: '1' },
            { id: 3, name: "Frame 02", url: '../../../../../assets/images/frame/f3.png', type: '1' },
            { id: 5, name: "Frame 05", url: '../../../../../assets/images/frame/f5.png', type: '1' },
            { id: 6, name: "Frame 05", url: '../../../../../assets/images/frame/f6.png', type: '1' },
            { id: 9, name: "Frame 05", url: '../../../../../assets/images/frame/f9.jpg', type: '0' },
            { id: 1, name: "Frame 01", url: '../../../../../assets/images/frame/f1.jpg', type: '0' },


            { id: 13, name: "Frame 01", url: '../../../../../assets/images/frame/01/Mau-hoa-don-VAT_0.jpg', type: '0' },
            { id: 16, name: "Frame 01", url: '../../../../../assets/images/frame/01/Mau-hoa-don-VAT_3.jpg', type: '0' },
            { id: 17, name: "Frame 01", url: '../../../../../assets/images/frame/01/Mau-hoa-don-VAT_4.jpg', type: '0' },
            { id: 18, name: "Frame 01", url: '../../../../../assets/images/frame/01/Mau-hoa-don-VAT_5.jpg', type: '0' },
            { id: 19, name: "Frame 01", url: '../../../../../assets/images/frame/01/Mau-hoa-don-VAT_6.jpg', type: '0' },
            { id: 20, name: "Frame 01", url: '../../../../../assets/images/frame/01/Mau-hoa-don-VAT_7.jpg', type: '0' },
            { id: 21, name: "Frame 01", url: '../../../../../assets/images/frame/01/Mau-hoa-don-VAT_8.jpg', type: '0' },
            { id: 22, name: "Frame 01", url: '../../../../../assets/images/frame/01/Mau-hoa-don-VAT_9.jpg', type: '0' },
            { id: 23, name: "Frame 01", url: '../../../../../assets/images/frame/01/Mau-hoa-don-VAT_10.jpg', type: '0' },
            { id: 24, name: "Frame 01", url: '../../../../../assets/images/frame/01/Mau-hoa-don-VAT_11.jpg', type: '0' },
            { id: 25, name: "Frame 01", url: '../../../../../assets/images/frame/01/Mau-hoa-don-VAT_12.jpg', type: '0' },
            { id: 26, name: "Frame 01", url: '../../../../../assets/images/frame/01/Mau-hoa-don-VAT_13.jpg', type: '0' },
            { id: 28, name: "Frame 01", url: '../../../../../assets/images/frame/01/Mau-hoa-don-VAT_15.jpg', type: '0' },
            { id: 29, name: "Frame 01", url: '../../../../../assets/images/frame/01/Mau-hoa-don-VAT_16.jpg', type: '0' },
            { id: 30, name: "Frame 01", url: '../../../../../assets/images/frame/01/Mau-hoa-don-VAT_17.jpg', type: '0' },
            { id: 31, name: "Frame 01", url: '../../../../../assets/images/frame/01/Mau-hoa-don-VAT_18.jpg', type: '0' },
            { id: 32, name: "Frame 01", url: '../../../../../assets/images/frame/01/Mau-hoa-don-VAT_19.jpg', type: '0' },


            // { id: 41, name: "Frame 01", url: '../../../../../assets/images/frame/01/Mau-hoa-don-VAT_28.jpg', type: '0' },
            { id: 42, name: "Frame 01", url: '../../../../../assets/images/frame/01/Mau-hoa-don-VAT_29.jpg', type: '0' },


            // ... (other frame items as needed)
        ];
    }

    /**
     * Getter for backgrounds, lazily loads data if not already initialized.
     */
    public getBackgrounds(): Array<Background> {
        if (this.bgs === null) {
            this.bgs = this.loadBackgrounds();
        }
        return this.bgs;
    }

    /**
     * Private method to load backgrounds data when needed.
     */
    private loadBackgrounds(): Array<Background> {
        return [
            { id: 1, name: "Background 01", url: '../../../../../assets/images/bg/1.png' },
            { id: 2, name: "Background 01", url: '../../../../../assets/images/bg/2.png' },
            { id: 3, name: "Background 02", url: '../../../../../assets/images/bg/3.png' },
            { id: 4, name: "Background 04", url: '../../../../../assets/images/bg/4.png' },
            { id: 5, name: "Background 05", url: '../../../../../assets/images/bg/5.png' },
            { id: 6, name: "Background 05", url: '../../../../../assets/images/bg/6.png' },
            { id: 7, name: "Background 05", url: '../../../../../assets/images/bg/7.png' },
            { id: 8, name: "Background 05", url: '../../../../../assets/images/bg/8.png' },
            { id: 9, name: "Background 05", url: '../../../../../assets/images/bg/9.png' },
            { id: 10, name: "Background 05", url: '../../../../../assets/images/bg/10.png' },
            { id: 11, name: "Background 05", url: '../../../../../assets/images/bg/11.png' },
            { id: 12, name: "Background 05", url: '../../../../../assets/images/bg/12.png' },
            // ... (other background items as needed)
        ];
    }
}