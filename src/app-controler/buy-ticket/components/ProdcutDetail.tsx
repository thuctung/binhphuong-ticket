"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Clock3, Info, Soup, X } from "lucide-react";
import { ProductBanaType } from "@/types/ticket";
import { getGuideByProductCode } from "@/app-controler/affi/getTicket/components/constants";
import { descriptionToHtml, sanitizeHtml, RICH_CLS } from "@/lib/description";

type Props = {
  product: ProductBanaType;
  onClose: () => void;
};

export default function ProductDetailModal({ product, onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const descHtml = sanitizeHtml(descriptionToHtml(product.description));

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-900/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[85vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-w-lg sm:rounded-3xl"
      >
        {/* Header - cam vàng giống nút Tạo đơn */}
        <div className="relative shrink-0 bg-gradient-to-r from-[#ffb12b] to-[#f26b1d] px-5 pb-4 pt-5 text-white">
          <button
            type="button"
            aria-label="Đóng"
            onClick={onClose}
            className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white/20 text-white transition hover:bg-white/30 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300/60"
          >
            <X size={18} />
          </button>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
            <Info size={14} />
            Chi tiết vé
          </span>

          <h3 className="mt-3 pr-10 font-display text-base font-bold uppercase leading-snug drop-shadow-sm sm:text-lg">
            {product.name}
          </h3>

          {(product.restaurantName || product.openTime || product.closeTime) && (
            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-white/95">
              {product.restaurantName && (
                <span className="inline-flex items-center gap-1.5">
                  <Soup size={14} />
                  {product.restaurantName}
                </span>
              )}
              {(product.openTime || product.closeTime) && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock3 size={14} />
                  {product.openTime || "--:--"} - {product.closeTime || "--:--"}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Nội dung cuộn được */}
        <div className="flex-1 space-y-4 overflow-y-auto bg-orange-50/50 p-5">
          {descHtml && (
            <div
              className={`rounded-2xl border border-orange-100 bg-white p-4 text-sm leading-relaxed text-slate-700 shadow-sm ${RICH_CLS}`}
              dangerouslySetInnerHTML={{ __html: descHtml }}
            />
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
