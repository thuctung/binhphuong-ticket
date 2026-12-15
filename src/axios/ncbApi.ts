import axios from "axios";
import { NCB_BANK } from "@/commons/constant";
import { getValidNCBToken } from "@/helpers/getTokenNCB";
import { env } from "@/lib/env";

const ncbApi = axios.create({
  baseURL: NCB_BANK.serviceURL,
  timeout: 500000,
  withCredentials: true,
  headers: {
    "ncb-client-id": env.NCB_CLIENT_ID,
    "Content-Type": "application/json",
  },
});

ncbApi.interceptors.request.use(async (config) => {
  const token = await getValidNCBToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default ncbApi;
