import { NextResponse } from "next/server";
import axios from "axios";
import { cookies } from "next/headers";

const API_BASE = "http://localhost:5100/api/v1";

// ======================================================
// GET SPRINT BY ID
// ======================================================
export async function GET(
  req: Request,
  context: { params: { id: string } }
) {
  try {
    const { id: sprintId } = context.params;

    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json({ message: "Token tidak ditemukan" }, { status: 401 });
    }

    const url = `${API_BASE}/sprint/detail/${sprintId}`;
    const response = await axios.get(url, {
      headers: { Authorization: `Bearer ${token}` },
    });

    return NextResponse.json(
      { status: "success", data: response.data },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("GET SPRINT ERROR:", error.response?.data || error.message);
    return NextResponse.json(
      { status: "error", message: error.message },
      { status: 500 }
    );
  }
}

// ======================================================
// UPDATE SPRINT
// ======================================================
export async function PUT(
  req: Request,
  context: { params: { id: string } }
) {
  try {
    const { id: sprintId } = context.params;
    const body = await req.json();

    // =========================
    // Ambil & validasi token
    // =========================
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Silakan login terlebih dahulu" },
        { status: 401 }
      );
    }

    // =========================
    // Decode JWT
    // =========================
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(Buffer.from(base64, "base64").toString());

    const companyId = payload.companyId || payload.company_id;

    if (!companyId) {
      return NextResponse.json(
        { message: "CompanyId tidak ditemukan dalam token." },
        { status: 400 }
      );
    }

    // =========================
    // Tambahkan companyId ke body
    // =========================
    body.companyId = companyId;

    console.log("BODY SEND:", body);

    // =========================
    // Kirim ke backend
    // =========================
    const url = `${API_BASE}/sprint/${sprintId}`;
    const response = await axios.put(url, body, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    return NextResponse.json(
      { status: "success", data: response.data },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("UPDATE SPRINT ERROR:", error.response?.data || error.message);
    return NextResponse.json(
      { status: "error", message: error.message },
      { status: 500 }
    );
  }
}

// ======================================================
// DELETE SPRINT
// ======================================================
export async function DELETE(
  req: Request,
  context: { params: { id: string } }
) {
  try {
    const { id: sprintId } = context.params;

    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token)
      return NextResponse.json({ message: "Token tidak ditemukan" }, { status: 401 });

    const url = `${API_BASE}/sprint/${sprintId}`;
    const response = await axios.delete(url, {
      headers: { Authorization: `Bearer ${token}` },
    });

    return NextResponse.json(
      { status: "success", data: response.data },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("DELETE SPRINT ERROR:", error.response?.data || error.message);
    return NextResponse.json(
      { status: "error", message: error.message },
      { status: 500 }
    );
  }
}
