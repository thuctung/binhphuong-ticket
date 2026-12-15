import { PaymentInfoSubmitType } from "@/app-controler/cart/types";
import ncbApi from "@/axios/ncbApi";
import { NextResponse } from "next/server";

export async function POST(req: any) {
  try {
    console.log("ncbApi", ncbApi);

    const { orderCode, amount, paymentCode }: PaymentInfoSubmitType = await req.json();
    const { data } = await ncbApi.post("/dynamic-accounts", {
      mid: "MERCHANT001",
      tid: "TERMINAL001",
      order_id: orderCode,
      payment_amount: amount,
      narrative: paymentCode,
      qr_type: "IBFT",
    });
    console.log("data", data);

    return NextResponse.json({ data }, { status: 200 });
  } catch (err) {
    console.log("err", err);
    return NextResponse.json({ error: err }, { status: 500 });
  }
}
