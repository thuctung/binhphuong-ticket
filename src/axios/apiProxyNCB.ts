import { getValidNCBToken } from "@/helpers/getTokenNCB";
import { env } from "@/lib/env";
import axios from "axios";

const apiNCB = axios.create({
  baseURL: env.NCB_PROXY_URL,
  timeout: 500000,
  withCredentials: true,
  headers: {
    "ncb-client-id": env.NCB_CLIENT_ID,
    "Content-Type": "application/json",
    "x-proxy-key": env.NCB_PROXY_API_KEY,
    "x-ncb-environment": env.ENVIRONMENT,
  },
});

apiNCB.interceptors.request.use(async (config) => {
  const token = await getValidNCBToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiNCB.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("NCB API Error:", {
      status: error.response?.status,
      message: error.message,
    });

    return Promise.reject(error);
  }
);

export default apiNCB;
