

export interface NavItem {
    id?: number;
    title?: string;
    icon?: string;
    isDropDown?: boolean;
    route?:string;
    childrenLi?: Array<NavItem>;
    // items?: NavItem[];
    // isHasChildren?: boolean;
    // parentId?: string;
    // isDivider?: boolean;
}
