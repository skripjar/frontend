import axios from "axios";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export const runtime = "nodejs";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Token tidak ditemukan. Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    const url = "https://api.hellokpi.my.id/api/v1/company";

    const res = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      withCredentials: true,
    });

    return NextResponse.json(res.data, { status: 200 });
  } catch (err: any) {
    const status = err?.response?.status || 500;
    const detail = err?.response?.data || err?.message || "Unknown error";

    return NextResponse.json(
      {
        message: "Gagal mengambil data company.",
        detail,
      },
      { status }
    );
  }
}
