"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import LabelForm from "@/components/ui/customs/forms/label";
import { useProfileStore } from "@/stores/useProfileStore";
import { AdminReportResponseType, SearchTableType, SearchTicketSale } from "@/types";
import { df_From, df_To } from "@/app-controler/admin/history/constant";
import { CountTicketType } from "@/app-controler/affi/stats/type";
import { SiteType } from "@/types/ticket";
import { getTicketSaleAdmin } from "@/app-controler/admin/history/api";
import { countTicketSale } from "@/app-controler/affi/stats/api";
import { getSiteByStatus } from "@/components/GetTicketForm/api";
import { CustomTable, TableColumn } from "@/components/ui/customs/table";
import { getSideItem } from "@/app-controler/admin/product-mgt/contants";
import { BASIC_DATE_FORMAT, dayjsEx, FULL_DATE_FORMAT } from "@/helpers/dateTime";
import { statusClass } from "@/app-controler/admin/affiliate-mgt/constants";
import { StatusData } from "@/app-controler/affi/stats/contants";
import { get } from "lodash";
import DatePickerCustom from "@/components/ui/date-picker";
import { inputCls } from "@/components/ui/const-class";
import { formatVND } from "@/lib/money";

const intForm: SearchTicketSale = {
  location: "",
  from: df_From,
  to: df_To,
  status: "",
  siteCode: "",
};

export default function MemberHistoryController() {
  const router = useRouter();
  const pathname = usePathname();
  const { profile } = useProfileStore((state: any) => state);

  const [totalPages, setTotalPage] = useState(0);

  const [orderList, setOrderList] = useState<AdminReportResponseType[]>([]);

  const [siteList, setSiteList] = useState<SiteType[]>([]);

  const [params, setParams] = useState<SearchTableType<SearchTicketSale>>({
    searchValue: intForm,
    currentPage: 1,
  });

  useEffect(() => {
    if (!profile && !profile?.user_id) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [profile, router, pathname]);

  const handleChangeForm = (value: SearchTicketSale) => {
    setParams((pre) => ({
      ...pre,
      searchValue: { ...value },
    }));
  };

  const handleResetForm = () => {
    setParams({
      searchValue: intForm,
      currentPage: 1,
    });
  };

  const fetchTicketSale = async () => {
    if (!profile.email) return;
    const data = await getTicketSaleAdmin({
      ...params,
      searchValue: {
        ...params.searchValue,
        email: profile.email,
      },
    });
    if (data) {
      const { totalPages, listOrder } = data;
      setTotalPage(totalPages);
      setOrderList(listOrder);
    }
  };

  const fetchSiteList = async () => {
    const data = await getSiteByStatus(true);
    if (data) {
      setSiteList(data);
    }
  };

  useEffect(() => {
    if (profile.user_id) {
      fetchTicketSale();
    }
  }, [params, profile.user_id]);

  useEffect(() => {
    fetchSiteList();
  }, []);

  if (!profile || !profile?.user_id) {
    return (
      <div className="p-10 text-center text-xs text-neutral-500">Đang kiểm tra đăng nhập...</div>
    );
  }

  const columnAffStats: TableColumn<AdminReportResponseType>[] = [
    {
      key: "order_code",
      title: "Order code",
      align: "left",
      render: (row) => row.order_code || row.third_party_number,
    },
    {
      key: "site_code",
      title: "Địa điểm",
      align: "left",
      render: (row) => getSideItem(row.site_code, siteList)?.name,
    },
    {
      key: "product_name",
      title: "Tên vé",
      align: "left",
    },
    {
      key: "price",
      title: "Giá vé",
      render: (row) => formatVND(row.price),
    },
    {
      key: "quantity",
      title: "Số lượng",
    },
    {
      key: "total",
      title: "Số tiền",
      render: (row) => formatVND(row.total),
    },
    {
      key: "third_party_number",
      title: "Third party number",
    },
    {
      key: "date_use",
      title: "Ngày sử dụng",
      render: (row) => dayjsEx(row.date_use).format(BASIC_DATE_FORMAT),
      align: "center",
    },

    {
      key: "status",
      title: "Trạng thái",
      align: "center",
      render: (row) => (
        <span className={statusClass[row.status]}>{get(StatusData, row.status)}</span>
      ),
    },

    {
      key: "created_at",
      title: "Ngày rút",
      render: (row) => dayjsEx(row.created_at).format(FULL_DATE_FORMAT),
      align: "center",
    },
  ];

  return (
    <main className="mx-auto w-full max-w-[1000px] px-4 py-8">
      <h1 className="text-[17px] font-semibold tracking-tight">Lịch sử giao dịch</h1>
      <p className="mt-1 text-xs text-neutral-500">Các vé bạn đã mua tại hệ thống công viên.</p>

      <form className="mt-6 mb-6 grid grid-cols-1 gap-4 rounded-2xl border border-neutral-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] md:grid-cols-4">
        <div className="space-y-2">
          <LabelForm text="Từ ngày" htmlFor="from" />
          <DatePickerCustom
            value={params.searchValue.from}
            onChange={(date: string) => handleChangeForm({ ...params.searchValue, from: date })}
          />
        </div>
        <div className="space-y-2">
          <LabelForm text="Đến ngày" htmlFor="to" />
          <DatePickerCustom
            value={params.searchValue.to}
            onChange={(date: string) => handleChangeForm({ ...params.searchValue, to: date })}
          />
        </div>
        <div className="space-y-2">
          <LabelForm text="Công viên" htmlFor="parkId" />
          <select
            className={inputCls}
            value={params.searchValue.siteCode || ""}
            onChange={(e) => handleChangeForm({ ...params.searchValue, siteCode: e.target.value })}
          >
            <option value="">Chọn công viên</option>
            {siteList.map((site) => (
              <option key={site.code} value={site.code}>
                {site.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-end gap-2">
          <button
            type="submit"
            className="h-10 flex-1 cursor-pointer rounded-lg bg-[#61a05e] text-xs font-semibold text-white transition-colors hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Tìm kiếm
          </button>
          <button
            type="button"
            onClick={handleResetForm}
            className="h-10 cursor-pointer rounded-lg border border-neutral-200 px-3 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Xoá lọc
          </button>
        </div>
      </form>

      {/* Bảng danh sách */}
      <CustomTable
        columns={columnAffStats}
        data={orderList}
        onChangePage={(page) => setParams((pre) => ({ ...pre, currentPage: page }))}
        currentPage={params.currentPage}
        totalPages={totalPages}
      />
    </main>
  );
}
