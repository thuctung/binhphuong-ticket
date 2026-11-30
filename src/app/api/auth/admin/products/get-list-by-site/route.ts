import { NextResponse } from "next/server";

import { supabaseAdmin } from "@/lib/supabase/server";
import { DB_TABLE_NAME } from "@/commons/constant";

export async function POST(request: Request) {
  const { siteCode } = await request.json();

  const { data, error } = await supabaseAdmin
    .from(DB_TABLE_NAME.PRODUCTS)
    .select("code,description,order")
    .eq("site_code", siteCode);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    data,
  });
}
