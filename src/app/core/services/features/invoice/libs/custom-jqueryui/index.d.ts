
/// <reference types="jquery" />

interface JQuery {
    resizableTableColumns(options: JQueryUICustom.ResizableOptions): JQuery;
    resizableCustom(options: JQueryUICustom.ResizableOptions): JQuery;
    draggableCustom(options: JQueryUICustom.Draggable):JQuery
}
type Callback = (e?: JQuery.TriggeredEvent, $el?: JQuery<HTMLElement>, opt?: any) => void;

declare namespace JQueryUICustom {

    interface ResizableOptions  {
        handleSelector?:string,
        resizeWidth?:boolean,
        resizeHeight?: boolean,
        resizeWidthFrom?: string,
        resizeHeightFrom?: string,
        onDragStart?: Callback,
        onDragEnd?: Callback,
        onDrag?: Callback,
        touchActionNone?: boolean,
        instanceId?: any,
        minWidth?: number,
        minHeight?: number,
        maxWidth?: number,
        maxHeight?: number,
        isResizeWidth?:boolean,
        isResizeHeight?:boolean,
        handleId?:string,
        isAddHandle?:boolean,
        aspectRatio?: boolean,
        destroy?: boolean,
        isDetal?: boolean,
        isChangeWidthofNextTd?:boolean
   }
   
    interface Draggable  {
        cursor?: string,
        destroy?:boolean,
        onDragStart? : Callback,
        onDragging? : Callback,
        onDragEnd? : Callback,
   }
}
