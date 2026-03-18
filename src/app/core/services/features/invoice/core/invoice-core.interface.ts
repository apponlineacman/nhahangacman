export interface IInvoiceCore extends IInvoiceCoreEditor{
    // frame
    changeFrame(url:string):void;
    opacityFrame(opacity:any):void;
    changeColorFrame(url:string): void;
    // background
    changeBg(url:string):void;
    changeColorBg(url:string): void;
    opacityBg(opacity:any):void;
    activeBg():void;
    removeActiveBg():void;
    destroyBg():void;
    // logo
    activeLogo():void;
    autoClickLogo():void;
    removeLogoEvent():void;
    changeLogoFromUpload(url:any):void;
    //editor
    changeTextLabel(index: any, value: any):void;
}

export interface IInvoiceCoreEditor{
    displayToView(xmlFileName:string, xslFileName:string, idoutput:string, callback1: (idHidden: any) => void,callback:() =>void):void;
    // attribute element
    attributeToElement():void;
    removeAttributeToElement():void;

    // attribute label
    attributeToLabel(idsLabel:object):void;
    removeAttributeToLabel(idsLabel:object):void;
    
    // label nhãn
    clickActiveLabel(key:string):void;
    unClickActiveLabel():void;
    activeLabel(id:string):void;
    draggabelLabel(id:string):void;
    removeActiveLabel():void;

    // row
    activeRow(items: Record<string, { elementId: string }[]>):void;
    activeRowByAccordion(id:string):void;
    removeAllEventsAndActiveRows(isRemoveEvent?:boolean):void;

    // block
    activeBlock():void;
    findActiveBlockByAccordion(idAccordion:any):string;
    activeSpecificBlock(idActiveBlock:any):void;
    activeBlockByAccordion(idAccordion:any, isFindActiveBlock?:boolean,isNeedToActiveResize?:boolean):void;
    removeActiveBlock():void;

    // resize col
    activeResizeCol(scope:any):void;
    removeActiveResizeCol(scope:any):void;
    activeResizeColJquery(id?:any):void;
    removeResizeColJquery(scope:any):void;
    removeResizeTd(tdId:any):void;
    addResizeToTable():void;
    removeResizeToTable():void;
    addResizeToTd():void;
    addResizeToSpecificTd(ids:any):void;
    removeResizeToTd():void;

}

export class Options{
    mainBlockClass:string = '';
    logoId:string =  '';
    selector:string = '';
    iconLogoResizeClass:string =  '';
    iconBgResizeClass:string = '';
    frameClass:string =  '';
    bgClass:string =  '';
    contentClass:string =  '';
    dataMap:any =  null;
}