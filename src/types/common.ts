import { MouseEventHandler } from "react";

export type CommonType = {
  loadingGlobal: boolean;
  messageToast: string;
  confirm: ConfirmType;

  setGlobalLoading: (value: boolean) => void;

  setToastMessage: (value: string) => void;

  showConfirm: (value: ConfirmType) => void;
};

export type ConfirmType = {
  message: string | null;
  okFunc: Function | null;
  textOk: string | null;
  onCancle: Function | null;
};

export type MenuMgtType = {
  link: string;
  lable: string;
  color?: string;
  icon?: any;
};

export type StatusType = {
  title: string;
  value: string;
};

export type SideCard = {
  id: string;
  code: string;
  name: string;
  pre_price: number;
  exp: ExperienceCard;
  status: boolean;
};

export type ExperienceCard = {
  key: string;
  nameKey: LangKey;
  taglineKey: LangKey;
  badgeKey: LangKey;
  image1: string;
  image2: string;
  color: string;
  category: string;
  alt: string;
};

export type LangKey = "vi" | "en" | "zh" | "ko";

export type ButtonProp = {
  onClick: MouseEventHandler;
  classMore?: string;
  title?: string;
  disabled?: boolean;
  className?: string;
  type?: any;
};

export type SelectBoxProps = {
  value: string;
  onChange: (value: string) => void;
  firstOption?: boolean;
  className?: string;
  children: any;
  style?: any;
};

export type InputProps = {
  value: string;
  onChange: (value: string) => void;
  type: string;
  className?: string;
  placeholder: string;
};

export type UpdatePaymentStatusType = {
  message: string;
  orderCode: string;
  status: string;
};

export type NcbCallbackType = {
  merchant_order_id?: string | null;
  ncb_order_id?: string | null;
  payment_amount: number;
  datetime: number;
  ft_id?: string | null;
  signature: string;
  ft_narrative: string;
  [key: string]: unknown;
};
