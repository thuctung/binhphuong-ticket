import api from "@/axios";
import {
  CREATE_PAYMENT_WITH_MOMO,
  CREATE_PAYMENT_WITH_ONEPAY,
  GET_QR_PAYMENT_INFO,
} from "@/commons/apiURL";
import { useCommonStore } from "@/stores/useCommonStore";
import { CommonType } from "@/types";
import { PaymentInfoSubmitType } from "./types";

const { setGlobalLoading, setToastMessage }: CommonType | any = useCommonStore.getState();

export const paymentMomo = async (orderCode: string, totalPayment: number) => {
  try {
    setGlobalLoading(true);
    const { data }: any = await api.post(CREATE_PAYMENT_WITH_MOMO, { orderCode, totalPayment });
    return data;
  } catch (err: any) {
    setToastMessage(err.response?.data?.error || err.message || "Lỗi khi tải danh sách");
  } finally {
    setGlobalLoading(false);
  }
};

export const paymentOnePay = async (orderCode: string, paymentCode: string) => {
  try {
    setGlobalLoading(true);
    const { data }: any = await api.post(CREATE_PAYMENT_WITH_ONEPAY, { orderCode, paymentCode });
    return data;
  } catch (err: any) {
    setToastMessage(err.response?.data?.error || err.message || "Lỗi khi tải danh sách");
  } finally {
    setGlobalLoading(false);
  }
};

export const getQRPayment = async (payload: PaymentInfoSubmitType) => {
  try {
    setGlobalLoading(true);
    const { data }: any = await api.post(GET_QR_PAYMENT_INFO, payload);
    return data;
  } catch (err: any) {
    setToastMessage(err.response?.data?.error || err.message || "Lỗi khi tạo mã");
  } finally {
    setGlobalLoading(false);
  }
};
