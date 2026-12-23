import { PaymentInfoSubmitType } from "@/app-controler/cart/types";
import apiNCB from "@/axios/apiProxyNCB";
import { env } from "@/lib/env";
import { NextResponse } from "next/server";

export async function POST(req: any) {
  try {
    const { orderCode, amount, paymentCode }: PaymentInfoSubmitType = await req.json();
    const { data } = await apiNCB.post("/ncb/dynamic-accounts", {
      mid: env.NCB_MID,
      tid: env.NCB_TID,
      order_id: orderCode,
      payment_amount: amount,
      narrative: paymentCode,
      qr_type: "IBFT",
    });

    return NextResponse.json({ data }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ error: err }, { status: 500 });
  }
}
