import "server-only";
import { supabaseAdmin } from "@/lib/supabase/server";
import axios from "axios";
import { env } from "@/lib/env";
import { DB_TABLE_NAME } from "@/commons/constant";

const NCB_TOKEN_KEY = "ncb_token_key";

export async function getValidNCBToken() {
  const { data } = await supabaseAdmin
    .from(DB_TABLE_NAME.SYSTEM_SETTINGS)
    .select("*")
    .eq("key", NCB_TOKEN_KEY)
    .single();

  const now = Math.floor(Date.now() / 1000);
  if (!data || !data.value || data.expires_at - now < 60) {
    return await refreshNCPToken();
  }
  return data.value;
}

export async function refreshNCPToken() {
  try {
    const basicToken = Buffer.from(`${env.NCB_CLIENT_ID}:${env.NCB_PASSWORD}`).toString("base64");
    const params = new URLSearchParams();
    params.append("grant_type", "client_credentials");

    const { data } = await axios.post(`${env.NCB_PROXY_URL}/ncb/auth/token`, params, {
      headers: {
        Authorization: `Basic ${basicToken}`,
        "ncb-client-id": env.NCB_CLIENT_ID,
        "Content-Type": "application/x-www-form-urlencoded",
        "x-proxy-key": env.NCB_PROXY_API_KEY,
        "x-ncb-environment": env.ENVIRONMENT,
      },
    });

    if (data) {
      const now = Math.floor(Date.now() / 1000);
      const expiresAt = now + Number(data.expires_in);

      await supabaseAdmin.from(DB_TABLE_NAME.SYSTEM_SETTINGS).upsert({
        key: NCB_TOKEN_KEY,
        value: data.access_token,
        expires_at: expiresAt,
      });
      return data.access_token;
    }
    return null;
  } catch (e) {
    console.log("e", e);
    return null;
  }
}
