import { NcbCallbackType } from "@/types";
import { createPublicKey, verify, KeyObject } from "node:crypto";
import { env } from "./env";

export function loadPublicKey(raw = env.NCB_RS_PUBLIC_KEY): KeyObject {
  if (!raw) throw new Error("Thiếu NCB_RS_PUBLIC_KEY");
  const der = Buffer.from(
    raw
      .replace(/\\r|\\n/g, "")
      .replace(/-----[^-]+-----/g, "")
      .replace(/["'\s]/g, ""),
    "base64"
  );

  for (const type of ["spki", "pkcs1"] as const) {
    try {
      return createPublicKey({ key: der, format: "der", type });
    } catch {}
  }
  throw new Error("NCB_RS_PUBLIC_KEY sai định dạng hoặc bị thiếu ký tự");
}

export function verifyNcbSignature(payload: NcbCallbackType): boolean {
  if (!payload.signature) return false;

  const content = [
    payload.merchant_order_id,
    payload.ncb_order_id,
    payload.payment_amount,
    payload.ft_id,
    payload.datetime,
  ]
    .map((v) => v ?? "null")
    .join(":");

  return verify(
    "RSA-SHA256",
    Buffer.from(content, "utf8"),
    loadPublicKey(),
    Buffer.from(payload.signature, "base64")
  );
}
