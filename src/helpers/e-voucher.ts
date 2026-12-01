import jsPDF from "jspdf";
import { SendTicketInSystemMailType } from "@/app-controler/affi/getTicket/type";
import { getFontBase64, getFontBoldBase64, getImage } from "./loadFont";
import { PHONE_FILE_PDF } from "@/commons/constant";

const MARGIN = 6;

const NOTES = [
  "Quý khách vui lòng bảo mật vé.Vé đã mua không thể hoàn hủy và chỉ có giá trị sử dụng 1 lần.",
  "Mẫu e-voucher phải giữ nguyên định dạng của Moon Prince. Mọi thay đổi và chỉnh sửa đều không được chấp nhận để sử dụng dịch vụ.",
  "Vui lòng đến quầy vé Công viên và trình vé điện tử đã mua để đổi vé vào cửa.",
];

export const generateBookingVoucher = async (data: SendTicketInSystemMailType) => {
  const PAGE_W = 250;
  const FOOTER_H = 40;
  const PAD = 18;
  const leftX = PAD;
  const rightX = PAGE_W - PAD;

  // ===== THEME (vàng) =====
  const YELLOW = [245, 184, 0] as const;
  const WHITE = [255, 255, 255] as const;
  const CREAM = [255, 250, 235] as const;
  const DARK = [38, 34, 28] as const;
  const GREY = [120, 112, 98] as const;
  const GUIDE = [70, 62, 50] as const;
  const LINE = [230, 214, 160] as const;

  const moonPrice = getImage("/moonlogo.png");
  const thanTaiLogo = getImage("/nuithantai/logo.webp");
  const fontBase64 = await getFontBase64();
  const fontBold = await getFontBoldBase64();

  const createDoc = (pageH: number) => {
    const doc = new jsPDF({ unit: "px", format: [PAGE_W, pageH] });
    doc.addFileToVFS("Roboto-Regular.ttf", fontBase64);
    doc.addFont("Roboto-Regular.ttf", "Roboto", "normal");
    doc.addFileToVFS("Roboto-Bold.ttf", fontBold);
    doc.addFont("Roboto-Bold.ttf", "Roboto", "bold");
    return doc;
  };

  // Vẽ toàn bộ voucher, trả về toạ độ y cuối nội dung
  const render = (pdf: jsPDF, PAGE_H: number): number => {
    // nền
    pdf.setFillColor(...CREAM);
    pdf.rect(0, 0, PAGE_W, PAGE_H, "F");

    // ===== HEADER BAND =====
    pdf.setFillColor(...WHITE);
    pdf.rect(0, 0, PAGE_W, 56, "F");

    pdf.setFillColor(255, 255, 255);
    pdf.roundedRect(12, 12, 82, 32, 6, 6, "F");
    pdf.roundedRect(PAGE_W - 12 - 46, 12, 46, 32, 6, 6, "F");
    pdf.addImage(thanTaiLogo, "WEBP", 18, 17, 70, 22);
    pdf.addImage(moonPrice, "PNG", PAGE_W - 12 - 46 + 7, 16, 32, 24);

    // ===== TITLE =====
    pdf.setFont("Roboto", "normal");
    pdf.setFontSize(7);
    pdf.setTextColor(...GREY);
    pdf.text("E-VOUCHER", PAGE_W / 2, 76, { align: "center" });

    pdf.setFont("Roboto", "bold");
    pdf.setFontSize(14);
    pdf.setTextColor(...DARK);
    const titleLines = pdf.splitTextToSize("Công Viên Núi Thần Tài", PAGE_W - 40);
    pdf.text(titleLines, PAGE_W / 2, 92, { align: "center" });
    const titleH = (titleLines.length - 1) * 13;
    pdf.setFillColor(...YELLOW);
    pdf.rect(PAGE_W / 2 - 14, 98 + titleH, 28, 2, "F");

    // ===== INFO CARD =====
    const cardTop = 110 + titleH;
    const rowH = 28;
    const rows = 3 + (data.fullName ? 1 : 0); // [mã/ngày] [email] [tên?] [sđt]
    const cardH = rows * rowH + 8;

    pdf.setFillColor(255, 255, 255);
    pdf.setDrawColor(...LINE);
    pdf.setLineWidth(0.6);
    pdf.roundedRect(12, cardTop, PAGE_W - 24, cardH, 6, 6, "FD");
    pdf.setFillColor(...YELLOW);
    pdf.rect(12, cardTop + 8, 3, cardH - 16, "F");

    const innerX = 26;
    const rightColX = 135;
    const field = (label: string, value: string, x: number, rowIndex: number) => {
      const base = cardTop + 8 + rowIndex * rowH;
      pdf.setFont("Roboto", "normal");
      pdf.setFontSize(7);
      pdf.setTextColor(...GREY);
      pdf.text(label.toUpperCase(), x, base + 8);
      pdf.setFont("Roboto", "bold");
      pdf.setFontSize(10);
      pdf.setTextColor(...DARK);
      pdf.text(value || "—", x, base + 19);
    };

    let r = 0;
    field("Mã vé", data.orderCode, innerX, r);
    field("Ngày sử dụng", data.dateUse, rightColX, r);
    r++;
    field("Email", process.env.NEXT_PUBLIC_EMAIL_COMPANY || "", innerX, r);
    r++;
    if (data.fullName) {
      field("Tên khách hàng", data.fullName, innerX, r);
      r++;
    }
    field("Số điện thoại", data.phone || "", innerX, r);

    let y = cardTop + cardH + 24;

    // ===== THÔNG TIN VÉ =====
    pdf.setFillColor(...YELLOW);
    pdf.rect(leftX, y - 9, 3, 11, "F");
    pdf.setFont("Roboto", "bold");
    pdf.setFontSize(12);
    pdf.setTextColor(...DARK);
    pdf.text("Thông tin vé", leftX + 8, y);

    y += 10;
    pdf.setFontSize(10);
    pdf.setTextColor(...YELLOW);
    pdf.text("TÊN VÉ", leftX + 8, y + 9.5);
    pdf.text("SL", rightX - 8, y + 9.5, { align: "right" });

    y += 14 + 14;
    const qtyColumnWidth = 40;
    const nameColumnWidth = rightX - leftX - 8 - qtyColumnWidth;

    pdf.setFontSize(9);
    pdf.setTextColor(...DARK);
    pdf.setFont("Roboto", "bold");
    data.listTicket.forEach((item) => {
      const ticketLines = pdf.splitTextToSize(item.name || "", nameColumnWidth);
      const rowHeight = (ticketLines.length - 1) * 8 + 5;

      pdf.text(ticketLines, leftX + 8, y);
      pdf.text(`x${item.quantity}`, rightX - 8, y + 2, { align: "right" });

      const dividerY = y + rowHeight;
      pdf.setDrawColor(...LINE);
      pdf.setLineWidth(0.4);
      pdf.setLineDashPattern([1.5, 1.5], 0);
      pdf.line(leftX, dividerY, rightX, dividerY);

      y += rowHeight + 12;
    });
    pdf.setLineDashPattern([], 0);

    // ===== LƯU Ý =====
    y += 20;
    pdf.setFillColor(...YELLOW);
    pdf.rect(leftX, y - 9, 3, 11, "F");
    pdf.setFont("Roboto", "bold");
    pdf.setFontSize(12);
    pdf.setTextColor(...DARK);
    pdf.text("Lưu Ý", leftX + 8, y);
    y += 15;

    if (NOTES?.length) {
      pdf.setFont("Roboto", "normal");
      pdf.setTextColor(...GUIDE);
      pdf.setFontSize(8);
      pdf.setLineHeightFactor(1.5);
      NOTES.forEach((g: string) => {
        const lines = pdf.splitTextToSize(`• ${g}`, rightX - leftX);
        pdf.text(lines, leftX, y);
        const dimensions = pdf.getTextDimensions(lines);
        y += dimensions.h + 5;
      });
    }

    // ===== FOOTER =====
    pdf.setFillColor(...YELLOW);
    pdf.rect(0, PAGE_H - FOOTER_H, PAGE_W, FOOTER_H, "F");
    pdf.setFillColor(...DARK);
    pdf.rect(0, PAGE_H - FOOTER_H, PAGE_W, 2, "F");

    pdf.setTextColor(...DARK);
    pdf.setFont("Roboto", "bold");
    pdf.setFontSize(12);
    pdf.text("Moon Prince", PAGE_W / 2 - 28, PAGE_H - 15, { align: "center" });
    pdf.setFont("Roboto", "normal");
    pdf.setFontSize(9);
    pdf.text(`· Hotline: ${PHONE_FILE_PDF}`, PAGE_W / 2 + 36, PAGE_H - 15, {
      align: "center",
    });

    return y;
  };

  // Pass 1: đo chiều cao nội dung (chiều cao trang tự co giãn theo nội dung)
  const measureDoc = createDoc(2000);
  const endY = render(measureDoc, 2000);
  const PAGE_H = Math.ceil(endY + 6 + FOOTER_H);

  // Pass 2: render thật
  const pdf = createDoc(PAGE_H);
  render(pdf, PAGE_H);

  return Buffer.from(pdf.output("arraybuffer"));
};
