import React from "react";

import { formatVND } from "@/helpers/money";
import { AgentPriceType, ProductBanaType } from "@/types/ticket";
import { getPriceAgentAndMultiple, PRODUCT_TYPE } from "../constants";
import { CATEGORY_STYLES } from "../Customer/type";

import { Minus, Plus } from "lucide-react";
import ImageWithFallback from "@/components/ui/ImageFallback";
import { getImageProduct } from "@/app-controler/buy-ticket/contants";

interface Props {
  ticket: ProductBanaType;
  quantities: number;
  mapAgentPrice: Map<string, AgentPriceType>;
  formType: string;
  agentPriceDefault: number;
  setQty: (code: string, next: number) => void;
}

const TicketCard = React.memo(
  ({ ticket, setQty, quantities, formType, mapAgentPrice, agentPriceDefault }: Props) => {
    const style = CATEGORY_STYLES[ticket.personType] || {
      badgeBg: "bg-green-100",
      badgeText: "text-green-500",
      iconBg: "bg-green-400",
    };

    const handleChangeQuantity = (ticket: ProductBanaType, value: number, input = false) => {
      let num = quantities ?? 0;
      if (ticket.multiple > 1) {
        num += value;
      } else if (input) {
        num = value;
      } else {
        num += value;
      }
      setQty(ticket.code, num);
    };
    return (
      <article className="group mb-3 flex flex-col overflow-hidden rounded-2xl bg-white p-2.5 shadow-md shadow-ink/10 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-lg hover:shadow-ink/20 md:flex-row md:items-stretch md:gap-4 md:p-3">
        {/* Ảnh + badge */}
        <div className="relative aspect-[16/7] w-full shrink-0 overflow-hidden rounded-xl md:aspect-auto md:h-auto md:min-h-[120px] md:w-48 lg:w-56">
          <ImageWithFallback
            width={330}
            height={240}
            alt={ticket.name}
            className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            loading="lazy"
            src={`/buy-ticket-image${getImageProduct(ticket)}`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/5 to-transparent" />

          <span
            className={`absolute left-2 top-2 rounded-full px-2.5 py-1 font-display text-xs font-bold shadow ${style.badgeBg} ${style.badgeText}`}
          >
            {PRODUCT_TYPE[ticket.personType as keyof typeof PRODUCT_TYPE] || ticket.personType}
          </span>
        </div>

        {/* Nội dung */}
        <div className="flex flex-1 flex-col justify-between px-1 pb-1 pt-2.5 md:px-0 md:py-0.5">
          <h3 className="font-display text-base font-bold uppercase leading-snug md:text-lg">
            {ticket.name}
          </h3>

          <div className="mt-2 md:mt-1">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-ink/45 line-through">
                  Giá công bố:{" "}
                  {formatVND(
                    ticket.multiple ? ticket.publicPrice / ticket.multiple : ticket.publicPrice
                  )}
                </p>

                <p className="font-display text-lg font-bold leading-tight text-[#e5252a]">
                  {formatVND(
                    getPriceAgentAndMultiple(ticket, formType, mapAgentPrice, agentPriceDefault)
                  )}
                </p>
              </div>

              <div className="flex items-center overflow-hidden rounded-lg border border-ink/15">
                <button
                  type="button"
                  aria-label="Giảm số lượng"
                  onClick={() => handleChangeQuantity(ticket, -ticket.multiple)}
                  disabled={!quantities}
                  className="flex h-8 w-8 items-center justify-center text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 disabled:opacity-30"
                >
                  <Minus size={14} />
                </button>

                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={quantities ?? 0}
                  disabled={ticket.multiple > 1}
                  onChange={(e) => handleChangeQuantity(ticket, Number(e.target.value) || 0, true)}
                  aria-label={`Số lượng ${ticket.name}`}
                  className="h-8 w-10 text-center text-sm font-semibold text-[#1C2620] outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />

                <button
                  type="button"
                  aria-label="Tăng số lượng"
                  onClick={() => handleChangeQuantity(ticket, ticket.multiple)}
                  className="flex h-8 w-8 items-center justify-center text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            {ticket.multiple > 1 ? (
              <p className="mt-0.5 text-right text-[11px] text-[#ff006c]">
                {`Số vé phải là bội của: ${ticket.multiple}`}
              </p>
            ) : null}

            {(ticket?.minQuantity || 1) > 1 ? (
              <p className="mt-0.5 text-right text-[11px] text-[#ff006c]">
                {`Số vé tối thiểu là: ${ticket.minQuantity}`}
              </p>
            ) : null}
          </div>
        </div>
      </article>
    );
  }
);
export default TicketCard;
