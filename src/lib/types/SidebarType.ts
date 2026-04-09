export type MenuItemType = {
    label: string;
    path: string;
    icon: string | React.ReactNode;
    onClick?: () => void | {};
};