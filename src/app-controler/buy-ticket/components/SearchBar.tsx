"use client";

import DatePickerCustom from "@/components/ui/date-picker";
import DropdownSearch from "@/components/ui/dropdown-search";
import { SiteType } from "@/types/ticket";
import { Info, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { toDate } from "../contants";
import { FormDataType } from "../type";
import { useTranslation } from "@/lib/i18n/client";
import { get } from "lodash";
import { SITE_CODES } from "@/commons/constant";
import dayjs from "dayjs";
import { BASIC_DATE_FORMAT } from "@/helpers/dateTime";
import CreateMemberForm from "@/components/ui/create-member";
import { useProfileStore } from "@/stores/useProfileStore";

type SearchBarProp = {
  siteList: SiteType[];
  formData: FormDataType;
  onChangeFormData: (key: keyof FormDataType, value: string) => void;
  onSearch: () => void;
};

export default function SearchBar({
  formData,
  siteList,
  onChangeFormData,
  onSearch,
}: SearchBarProp) {
  const { t, lng } = useTranslation();

  const { profile } = useProfileStore((state: any) => state);

  const [createMemberOpen, setCreateMemberOpen] = useState(false);

  const lisStateCover = useMemo(
    () => siteList.map((item) => ({ value: item.code, label: get(item, lng, item.name) })),
    [siteList]
  );

  const maxDate = useMemo(() => {
    const date = new Date();

    if (formData.site_code === SITE_CODES.NUITHANTAI) {
      date.setDate(date.getDate() + 3);
    } else {
      date.setMonth(date.getMonth() + 3);
    }
    return dayjs(date).format(BASIC_DATE_FORMAT);
  }, [formData.site_code, toDate]);

  return (
    <section className="relative z-10 mx-auto -mt-16 ">
      <div className="rounded-2xl bg-white p-6 shadow-xl ring-1 ring-black/5 sm:p-8">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-[1.4fr_1fr_1fr_auto] md:items-end">
          <div>
            <label className="text-[11px] font-semibold">{t("buyticket.select_park")}</label>
            <DropdownSearch
              options={lisStateCover}
              value={formData.site_code}
              onChange={(value: string) => onChangeFormData("site_code", value)}
              placeholder={t("buyticket.select_park")}
              searchPlaceholder={t("buyticket.search_placeholder")}
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold">{t("buyticket.usage_date")}</label>
            <DatePickerCustom
              name="date_use"
              id="date_use"
              value={formData.date_use}
              onChange={(value: any) => onChangeFormData("date_use", value)}
              minDate={toDate}
              maxDate={maxDate}
              className="shadow-none border border-gray-200 h-12 rounded-xl"
            />
          </div>
          <button
            onClick={onSearch}
            className=" flex items-center justify-center  gap-2 h-10 w-full rounded-lg bg-[#61a05e] text-xs font-semibold text-white transition-colors hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2"
          >
            <Search size={18} />
            {t("buyticket.search")}
          </button>
        </div>

        {!profile?.user_id ? (
          <div className="mt-5 flex items-start gap-2 text-sm text-gray-500">
            <Info size={16} className="mt-0.5 shrink-0" />
            <span>
              <span
                rel="noopener noreferrer"
                className="cursor-pointer font-medium text-amber-600 underline"
                onClick={() => setCreateMemberOpen(true)}
              >
                {t("buyticket.register_now")}
              </span>{" "}
              {t("buyticket.get_offers")}
            </span>
          </div>
        ) : null}
      </div>
      {createMemberOpen && (
        <CreateMemberForm open={createMemberOpen} onOpenChange={setCreateMemberOpen} />
      )}
    </section>
  );
}
