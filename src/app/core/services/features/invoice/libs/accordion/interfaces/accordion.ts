type Callback = (element:any) => void;
export interface IAccordion {
    click(): void;
    close($content:JQuery<HTMLElement>, speed:number):void;
    closeOne($content:JQuery<HTMLElement>):void;
    hover($element:JQuery<HTMLElement>):void;
    open($content:JQuery<HTMLElement>, speed:number):void;
    closeAll():void;
}

export class CustomData {
    header: string = '';
    content: string = '';
    titleMain: string = '';
}

export class Options {
    multiExpand:boolean =  false;
    animationSpeed:number = 400;
    handleClass:string =  '';
    contentClass:string= '';
    hoverable:boolean =  true;
    siblingToLocateIconClass:string = '';
    isIconBefore:boolean = false;
    isOpenOneItemDefault:boolean = true;
    positionActive:number =  -1;
    isSelectMore:boolean =  false;
    collapsible:boolean =  false;
    isCloseAccordionNested:boolean =  false;
    parent:string =  '';
    callBack: Callback = () => {}; 
    selectedItem: Callback = () => {}; 
    selectedItemEditor: Callback = () => {}; 
}