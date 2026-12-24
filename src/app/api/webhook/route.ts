import { DB_TABLE_NAME, STATUS_COMMON_TYPE, TYPE_TRANSFER } from "@/commons/constant";
import { env } from "@/lib/env";
import { verifyNcbSignature } from "@/lib/ncb";
import { supabaseAdmin } from "@/lib/supabase/server";
import { NcbCallbackType } from "@/types";
import { NextResponse } from "next/server";

const secret = env.NCB_PAY_SECRET_KEY;

export async function POST(req: any) {
  let paymenCode = "";
  try {
    const authHeader = req.headers.get("authorization") ?? "";
    const expected = `Basic ${Buffer.from(`${env.NCB_CLIENT_ID}:${env.NCB_PASSWORD}`).toString("base64")}`;
    let payload: NcbCallbackType;
    payload = await req.json();
    // if (authHeader !== expected) {
    //   await supabaseAdmin
    //     .from("system_logs")
    //     .insert({
    //       message: `Không đúng bảo mật: ${authHeader} ${JSON.stringify(req.headers)}`,
    //     })
    //     .select();
    //   return NextResponse.json({ error: "Không đúng bảo mật" }, { status: 500 });
    // }

    await supabaseAdmin
      .from("system_logs")
      .insert({
        message: `Không đúng bảo mật: ${authHeader} ${JSON.stringify(req.headers)}`,
      })
      .select();

    if (!verifyNcbSignature(payload)) {
      return Response.json({ message: "Invalid signature" }, { status: 401 });
    }

    const { payment_amount, ft_narrative } = payload;

    const payment_content = ft_narrative || "";
    const transferAmount = Number(payment_amount);

    const parts = payment_content.trim().split(/\s+/);
    const payment_code = parts[0];
    paymenCode = payment_code;
    let resMessage = "";

    if (payment_code) {
      const typeTransfer = payment_code.slice(0, 3);
      if (typeTransfer === TYPE_TRANSFER.AFF) {
        // aff nạp tiền
        await supabaseAdmin.rpc(DB_TABLE_NAME.FUNC_AFF_ADD_MONEY, {
          amount_to_add: transferAmount,
          payment_code_transf: payment_code,
        });
      } else {
        // customer by ticket
        const { data: order, error: findError } = await supabaseAdmin
          .from(DB_TABLE_NAME.ORDERS)
          .select("*")
          .eq("payment_code", payment_code)
          .single();

        if (order && order.status === STATUS_COMMON_TYPE.PENDING) {
          let status_payment = STATUS_COMMON_TYPE.SUCCESS;
          let description = "";
          if (transferAmount < order.total_amount) {
            status_payment = STATUS_COMMON_TYPE.ERROR;
            description = "Số tiền thanh toán không đúng";
            resMessage = "Số tiền thanh toán không đúng";
          }
          await supabaseAdmin
            .from(DB_TABLE_NAME.ORDERS)
            .update({
              status_payment,
              paid_at: new Date().toISOString(),
              description,
            })
            .eq("payment_code", payment_code);
        } else {
          resMessage = "Không tìm thấy order phù hợp";
        }
      }
    } else {
      resMessage = "Không tìm thấy mã thanh toán phù hợp";
    }

    if (resMessage) {
      await supabaseAdmin.from("system_logs").upsert({
        message: resMessage,
      });
      return NextResponse.json({ error: resMessage }, { status: 200 });
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.stack || err.message : String(err);

    console.error("[CATCH ERROR]", message);

    try {
      const result = await supabaseAdmin
        .from("system_logs")
        .insert({
          message,
        })
        .select();

      console.log("[DB INSERT RESULT]", JSON.stringify(result));

      if (result.error) {
        console.error("[DB INSERT FAILED]", {
          code: result.error.code,
          message: result.error.message,
          details: result.error.details,
          hint: result.error.hint,
        });
      }
    } catch (dbErr) {
      console.error("[DB EXCEPTION]", dbErr);
    }

    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
