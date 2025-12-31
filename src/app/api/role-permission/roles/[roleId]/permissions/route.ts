import { NextResponse } from "next/server";
import axios from "axios";
import { cookies } from "next/headers";


// Helper untuk ambil token & companyId dari cookie
async function getTokenAndCompanyId() {

    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

  if (!token) {
    return { error: NextResponse.json(
      { message: "Token tidak ditemukan. Silakan login terlebih dahulu." },
      { status: 401 }
    ) };
  }

  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(Buffer.from(base64, "base64").toString());
    const companyId = payload.companyId || payload.company_id;

    if (!companyId) {
      return { error: NextResponse.json(
        { message: "Perusahaan tidak ditemukan pada token." },
        { status: 400 }
      ) };
    }

    return { token, companyId };
  } catch (err) {
    return { error: NextResponse.json(
      { message: "Token tidak valid." },
      { status: 400 }
    ) };
  }
}

// ✅ GET: Ambil permissions untuk role tertentu
export async function GET(req: Request, { params }: { params: { roleId: string } }) {
  const { roleId } = params;
  const { token, companyId, error } = await getTokenAndCompanyId();
  if (error) return error;

  try {
    const res = await axios.get(
      `${process.env.API}/role-permission/${companyId}/roles/${roleId}/permissions`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        withCredentials: true,
      }
    );

    const permissions = Array.isArray(res.data) ? res.data : res.data.data || [];
    return NextResponse.json(permissions);
  } catch (error: any) {
    console.error("Error fetching role permissions:", error);
    return NextResponse.json(
      { error: "Internal Server Error", details: error.message },
      { status: 500 }
    );
  }
}

// ✅ POST: Tambah permission ke role tertentu
export async function POST(req: Request, { params }: { params: { roleId: string } }) {
  const { roleId } = params;
  const { token, companyId, error } = await getTokenAndCompanyId();
  if (error) return error;

  try {
    const body = await req.json();

    if (!body.permissionIds || !Array.isArray(body.permissionIds)) {
      return NextResponse.json(
        { message: "permissionIds harus berupa array" },
        { status: 400 }
      );
    }

    const res = await axios.post(
      `${process.env.API}/role-permission/${companyId}/roles/${roleId}/permissions`,
      body,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        withCredentials: true,
      }
    );

    return NextResponse.json({
      success: true,
      data: res.data,
      message: "Permission untuk role berhasil ditambahkan!",
    });
  } catch (error: any) {
    console.error("Error di API Next (POST):", error);
    return NextResponse.json(
      { message: "Internal server error", error: error.message },
      { status: 500 }
    );
  }
}

// ✅ PUT: Update permissions untuk role tertentu
export async function PUT(req: Request, { params }: { params: { roleId: string } }) {
  const { roleId } = params;
  const { token, companyId, error } = await getTokenAndCompanyId();
  if (error) return error;

  try {
    const body = await req.json();

    if (!body.permissionIds || !Array.isArray(body.permissionIds)) {
      return NextResponse.json(
        { message: "permissionIds harus berupa array" },
        { status: 400 }
      );
    }

    const res = await axios.put(
      `${process.env.API}/role-permission/${companyId}/roles/${roleId}/permissions`,
      body,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        withCredentials: true,
      }
    );

    return NextResponse.json({
      success: true,
      data: res.data,
      message: "Permissions untuk role berhasil diperbarui!",
    });
  } catch (error: any) {
    console.error("Error di API Next (PUT):", error);
    return NextResponse.json(
      { message: "Internal server error", error: error.message },
      { status: 500 }
    );
  }
}
