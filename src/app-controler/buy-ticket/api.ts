import api from "@/axios";
import { SUN_GET_PRODOCT_LIST, GET_PRODUCT_BY_SITE } from "@/commons/apiURL";
import { BASIC_DATE_FORMAT, SERVER_DATE_FORMAT } from "@/helpers/dateTime";
import { groupTickets } from "@/helpers/genCode";
import { useCommonStore } from "@/stores/useCommonStore";
import { CommonType } from "@/types";
import dayjs from "dayjs";
import { get } from "lodash";
import { toMapByCode } from "./contants";

const { setToastMessage, setGlobalLoading }: CommonType | any = useCommonStore.getState();

export const getProductSunAndSystem = async (siteCodes: string, date: string) => {
  try {
    setGlobalLoading(true);
    const [resSun, resSystem] = await Promise.all([
      api.post(SUN_GET_PRODOCT_LIST, {
        siteCodes,
        date,
      }),
      api.post(GET_PRODUCT_BY_SITE, {
        siteCode: siteCodes,
      }),
    ]);

    const { data } = resSun;

    if (data.errors[0]) {
      setToastMessage(data.messages[0]);
      return [];
    }
    if (data.result.length === 0) {
      setToastMessage(
        `SAP không cấu hình mở bán cho sản phẩm vào ngày ${dayjs(date, SERVER_DATE_FORMAT).format(BASIC_DATE_FORMAT)}`
      );
    }
    const productsInSystem = get(resSystem, ["data", "data"]) || [];
    const mapProdSystem = toMapByCode(productsInSystem);
    return groupTickets(data.result, mapProdSystem);
  } catch (e) {
    console.log("🚀 ~ file: api.ts:49 ~ getProductSunAndSystem ~ e:", e);
    setToastMessage("Có lỗi xảy ra! Thử lại sau");
  } finally {
    setGlobalLoading(false);
  }
};
