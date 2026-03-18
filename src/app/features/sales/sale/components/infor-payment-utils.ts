export class InforPaymentUtil {
    caculateMoneyCombineTaxAndSale(totalPrice: any, taxPrice: any, salePrice: any) {
        return totalPrice - salePrice + parseInt(taxPrice);
    }

    caculateMoneyAfterTax(totalPrice: any, paidPrice: any) {
        return totalPrice + paidPrice;
    }

    caculateMoneyAfterCk(totalPrice: any, salePrice: any) {
        return totalPrice - salePrice;
    }

    caculatePaid(totalPrice: any, percent: any) {
        return totalPrice * (Number(percent) / 100)
    }
}