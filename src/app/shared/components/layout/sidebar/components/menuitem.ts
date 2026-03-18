export interface MenuItem {
    id: string;
    title: string;
    icon: string;
    svgIcon?: string;
    isShow?:boolean;
    childrenLi: Array<Li>;
}

export interface Li {
    id: string;
    title: string;
    icon: string;
    svgIcon?: string;
    isShow?:boolean;
    route?: string;
    isShowPopup?:boolean;
    isDropDown?: boolean;
    isChildLast?: boolean,
    childrenLi?: Array<Li>
}