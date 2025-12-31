import axios from "axios";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
     const token = cookieStore.get("accessToken")?.value;
   
        if (!token) {
      return NextResponse.json(
        { message: "Token tidak ditemukan. Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    // Decode JWT (ambil payload)
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(Buffer.from(base64, "base64").toString());

    const companyId = payload.companyId || payload.company_id;

    if (!companyId) {
      return NextResponse.json(
        { message: "companyId tidak ditemukan di dalam token." },
        { status: 400 }
      );
    }

    console.log()
    if (!token) {
      return NextResponse.json(
        { message: "Token tidak ditemukan. Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    if (!companyId) {
      return NextResponse.json(
        { message: "companyId tidak ditemukan. Silakan login ulang." },
        { status: 400 }
      );
    }

    const body = await req.json();      
    const res = await axios.post(`${process.env.API}/auth/register-member/${companyId}`, body, {
       headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      withCredentials: true,
    });

    return NextResponse.json({
      success: true,
      data: res.data,
    });
  } catch (error: any) {
    console.error("Error adding user:", error.message);
    return NextResponse.json(
      { success: false, error: "Gagal menambah member" },
      { status: 500 }
    );
  }
}