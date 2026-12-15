import { env } from "@/lib/env";
import { SendTicketInSystemMailType } from "@/app-controler/affi/getTicket/type";
import { generateBookingVoucher } from "@/helpers/e-voucher";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { DB_TABLE_NAME, ERROR_MESSAGE, PHONE_ADMIN, STATUS_COMMON_TYPE } from "@/commons/constant";
import resendMail from "@/axios/resendMail";

const adminMail = env.SEND_MAIL_ADMIN;
export async function POST(req: Request) {
  if (env.ENVIRONMENT === "develop") return new Response("ok", { status: 200 });

  const body: SendTicketInSystemMailType = await req.json();
  const {
    email,
    listTicket,
    phone,
    dateUse,
    orderCode,
    paymentCode,
    fullName,
    payloadUpdateBalance,
  } = body;
  try {
    const pdfBuffer: any = await generateBookingVoucher(body);
    const toMail = ["sales2@nuithantai.vn", "sales7@nuithantai.vn", adminMail];
    if (email !== adminMail) {
      toMail.push(email);
    }
    await resendMail.emails.send({
      from: "Moon Prince System<noreply@dulichhoangnguyet.com>",
      to: toMail,
      subject: `Đặt vé Núi Thần Tài ${orderCode}, Ngày ${dateUse}`,
      html: `
        <div style="background-color: #FFFAEB; padding: 24px 12px; font-family: Arial, Helvetica, sans-serif; color: #26221C;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #E6D6A0; border-radius: 10px; border-collapse: separate; overflow: hidden;">

            <tr>
              <td bgcolor="#F5B800" style="background-color: #F5B800; padding: 22px 28px;">
                <div style="font-size: 12px; letter-spacing: 2px; color: #26221C;">E-VOUCHER</div>
                <div style="font-size: 24px; font-weight: bold; color: #26221C; margin-top: 4px;">Moon Prince</div>
              </td>
            </tr>
            <tr>
              <td bgcolor="#26221C" style="background-color: #26221C; height: 4px; line-height: 4px; font-size: 0;">&nbsp;</td>
            </tr>

            <tr>
              <td style="padding: 28px;">
                <h2 style="margin: 0 0 6px 0; font-size: 20px; color: #26221C;">Xác nhận đặt vé thành công</h2>
                <div style="width: 40px; height: 3px; background-color: #F5B800; margin-bottom: 16px;"></div>
                <p style="margin: 0 0 20px 0; font-size: 14px; line-height: 1.6; color: #46403A;">
                  Cảm ơn bạn đã đặt vé. Đơn hàng của bạn đã được ghi nhận với thông tin như sau:
                </p>

                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse; background-color: #FFF8E1; border-left: 4px solid #F5B800;">
                  <tbody>
                    <tr>
                      <td style="padding: 10px 14px; font-size: 13px; color: #786F61; width: 150px;">Mã đơn hàng</td>
                      <td style="padding: 10px 14px; font-size: 14px; font-weight: bold; color: #26221C;">${orderCode}</td>
                    </tr>
                    <tr>
                      <td style="padding: 10px 14px; font-size: 13px; color: #786F61; border-top: 1px dashed #E6D6A0;">Ngày sử dụng</td>
                      <td style="padding: 10px 14px; font-size: 14px; font-weight: bold; color: #26221C; border-top: 1px dashed #E6D6A0;">${dateUse}</td>
                    </tr>
                    ${
                      paymentCode
                        ? `<tr>
                            <td style="padding: 10px 14px; font-size: 13px; color: #786F61; border-top: 1px dashed #E6D6A0;">Mã thanh toán</td>
                            <td style="padding: 10px 14px; font-size: 14px; font-weight: bold; color: #26221C; border-top: 1px dashed #E6D6A0;">${paymentCode}</td>
                          </tr>`
                        : ""
                    }
                    ${
                      fullName
                        ? `<tr>
                            <td style="padding: 10px 14px; font-size: 13px; color: #786F61; border-top: 1px dashed #E6D6A0;">Tên khách hàng</td>
                            <td style="padding: 10px 14px; font-size: 14px; font-weight: bold; color: #26221C; border-top: 1px dashed #E6D6A0;">${fullName}</td>
                          </tr>`
                        : ""
                    }
                    <tr>
                      <td style="padding: 10px 14px; font-size: 13px; color: #786F61; border-top: 1px dashed #E6D6A0;">Email</td>
                      <td style="padding: 10px 14px; font-size: 14px; font-weight: bold; color: #26221C; border-top: 1px dashed #E6D6A0;">${email}</td>
                    </tr>
                    <tr>
                      <td style="padding: 10px 14px; font-size: 13px; color: #786F61; border-top: 1px dashed #E6D6A0;">Số điện thoại</td>
                      <td style="padding: 10px 14px; font-size: 14px; font-weight: bold; color: #26221C; border-top: 1px dashed #E6D6A0;">${phone}</td>
                    </tr>
                  </tbody>
                </table>

                <h3 style="margin: 28px 0 10px 0; font-size: 16px; color: #26221C; border-left: 4px solid #F5B800; padding-left: 8px;">Danh sách sản phẩm</h3>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse;">
                  <thead>
                    <tr>
                      <th bgcolor="#26221C" style="background-color: #26221C; color: #F5B800; padding: 10px 14px; text-align: left; font-size: 12px; letter-spacing: 1px;">SẢN PHẨM</th>
                      <th bgcolor="#26221C" style="background-color: #26221C; color: #F5B800; padding: 10px 14px; text-align: center; font-size: 12px; letter-spacing: 1px; width: 90px;">SỐ LƯỢNG</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${listTicket
                      .map(
                        (item) => `
                    <tr>
                      <td style="padding: 12px 14px; border-bottom: 1px dashed #E6D6A0; font-size: 14px; font-weight: bold; color: #26221C;">${item.name}</td>
                      <td style="padding: 12px 14px; border-bottom: 1px dashed #E6D6A0; font-size: 14px; font-weight: bold; text-align: center; color: #26221C;">x${item.quantity}</td>
                    </tr>`
                      )
                      .join("")}
                  </tbody>
                </table>

                <p style="margin: 28px 0 0 0; font-size: 14px; line-height: 1.6; color: #46403A;">
                  Vé điện tử được đính kèm trong email này. Vui lòng xuất trình mã khi sử dụng dịch vụ.
                </p>
                <p style="margin: 12px 0 0 0; font-size: 14px; line-height: 1.6; color: #46403A;">
                  Nếu cần hỗ trợ, vui lòng liên hệ bộ phận chăm sóc khách hàng:
                  <strong style="color: #26221C;">${PHONE_ADMIN}</strong>.
                </p>
                <p style="margin: 20px 0 0 0; font-size: 14px; line-height: 1.6; color: #46403A;">
                  Trân trọng,<br />
                  <strong style="color: #26221C;">Moon Prince</strong>
                </p>
              </td>
            </tr>

            <!-- FOOTER -->
            <tr>
              <td bgcolor="#F5B800" style="background-color: #F5B800; padding: 14px 28px; text-align: center; font-size: 13px; color: #26221C;">
                <strong>Moon Prince</strong> · Hotline: ${PHONE_ADMIN}
              </td>
            </tr>
          </table>
        </div>
      `,
      attachments: [
        {
          filename: `NUI_THAN_TAI_${orderCode}_${dateUse}.pdf`,
          content: pdfBuffer,
        },
      ],
    });

    if (payloadUpdateBalance) {
      await supabaseAdmin.rpc(DB_TABLE_NAME.FUNC_UPDATE_ORDER_BALANCE, {
        p_order_id: payloadUpdateBalance.order_id,
        p_user_id: payloadUpdateBalance.user_id,
        p_balance: payloadUpdateBalance.balance,
        p_amount: payloadUpdateBalance.amount,
        p_status: payloadUpdateBalance.status,
        p_description: payloadUpdateBalance.description,
        p_ordercode: payloadUpdateBalance.orderCode,
      });
    }

    return new Response(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="evoucher.pdf"',
      },
    });
  } catch (e) {
    if (payloadUpdateBalance) {
      await supabaseAdmin
        .from(DB_TABLE_NAME.ORDERS)
        .update({
          status: STATUS_COMMON_TYPE.ERROR,
          description: ERROR_MESSAGE.ERROR_SYSTEM_CREATE_TICKET,
        })
        .eq("id", payloadUpdateBalance.order_id);
    }
    return NextResponse.json(e, { status: 500 });
  }
}
