import axios from "axios";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

async function getTokenAndCompanyId() {
  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;
  console.log(token);
  if (!token) {
    return { error: NextResponse.json({ message: "Token tidak ditemukan" }, { status: 401 }) };
  }

  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(Buffer.from(base64, "base64").toString());
    const companyId = payload.companyId || payload.company_id;

    if (!companyId) {
      return { error: NextResponse.json({ message: "companyId tidak ditemukan pada token." }, { status: 400 }) };
    }

    return { token, companyId };
  } catch {
    return { error: NextResponse.json({ message: "Token tidak valid." }, { status: 400 }) };
  }
}

// ✅ GET: Ambil data absensi
export async function GET(req: Request) {
  const { token, companyId, error } = await getTokenAndCompanyId();
  if (error) return error;

  try {
    const { searchParams } = new URL(req.url);
    const tanggal = searchParams.get("tanggal");

    const userRes = await axios.get(`${process.env.API}/member/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const userId = userRes.data?.data?.id;
    if (!userId) return NextResponse.json({ message: "User ID tidak ditemukan" }, { status: 400 });

    let url = `${process.env.API}/absensi/${companyId}?userId=${userId}`;
    if (tanggal) url += `&tanggal=${tanggal}`;

    const res = await axios.get(url, { headers: { Authorization: `Bearer ${token}` } });

    return NextResponse.json({ success: true, data: res.data?.data || [], message: "Data absensi ditemukan" });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.response?.data?.message || "Gagal mengambil data absensi" },
      { status: 500 }
    );
  }
}

 
export async function POST(req: Request) {
  const { token, companyId, error } = await getTokenAndCompanyId();
  if (error) return error;

  try {
    const body = await req.json();
    const { status, latitude, longitude, foto, catatan } = body;

    if (!status) {
      return NextResponse.json(
        { success: false, message: "Status absensi tidak diberikan" },
        { status: 400 }
      );
    }

    // Ambil userId
    const userRes = await axios.get(`${process.env.API}/member/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const userId = userRes.data?.data?.id;
    if (!userId)
      return NextResponse.json({ message: "User ID tidak ditemukan" }, { status: 400 });

    // =========================
    // Tanggal & waktu WIB
    // =========================
    const nowDate = new Date();
    // sv-SE + timeZone Asia/Jakarta → format YYYY-MM-DD HH:MM:SS
    const [today, now] = nowDate
      .toLocaleString("sv-SE", { timeZone: "Asia/Jakarta" })
      .split(" ");

    // Ambil semua absensi user
    const checkRes = await axios.get(
      `${process.env.API}/absensi/${companyId}?userId=${userId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const allAbsensi = Array.isArray(checkRes.data?.data)
      ? checkRes.data.data
      : [checkRes.data?.data];
    const lastAbsensi = allAbsensi?.[0] ?? null;

    // ===== ABSENSI HADIR / MASUK =====
    if (status === "hadir") {
      let canAbsen = true;

      if (lastAbsensi?.tanggal) {
        // Jika absensi terakhir sama dengan hari ini dan sudah ada waktuMasuk → blok
        if (lastAbsensi.tanggal === today && lastAbsensi.waktuMasuk) {
          canAbsen = false;
        }
      }

      if (!canAbsen) {
        return NextResponse.json(
          { success: false, message: "Anda sudah absen masuk hari ini" },
          { status: 400 }
        );
      }

      if (!foto || !latitude || !longitude) {
        return NextResponse.json(
          { success: false, message: "Foto dan lokasi diperlukan untuk absen hadir" },
          { status: 400 }
        );
      }

      const payload: any = {
        userId,
        tanggal: today,
        waktuMasuk: now,
        status_absensi: "Hadir",
        latitude,
        longitude,
        foto,
      };

      if (catatan) payload.catatan = catatan;

      const res = await axios.post(`${process.env.API}/absensi/${companyId}`, payload, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });

      return NextResponse.json({
        success: true,
        data: res.data,
        message: "Absensi masuk berhasil",
      });
    }

    // ===== ABSENSI IZIN / SAKIT / CUTI =====
    if (status === "izin") {
      if (!catatan) {
        return NextResponse.json(
          { success: false, message: "Catatan wajib diisi untuk absen izin" },
          { status: 400 }
        );
      }

      const payload: any = {
        userId,
        tanggal: today,
        status_absensi: "Izin",
        catatan,
        waktuMasuk: now,
        waktuKeluar: null,
        latitude: latitude ?? null,
        longitude: longitude ?? null,
        foto: foto ?? null,
      };

      const res = await axios.post(`${process.env.API}/absensi/${companyId}`, payload, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });

      return NextResponse.json({
        success: true,
        data: res.data,
        message: "Absensi izin berhasil",
      });
    }

    // ===== STATUS LAIN / PULANG =====
    return NextResponse.json(
      {
        success: false,
        message: "Gunakan endpoint PUT untuk absen pulang",
      },
      { status: 400 }
    );
  } catch (err: any) {
    console.error(err.response?.data || err.message);
    return NextResponse.json(
      { success: false, message: err.response?.data?.message || "Gagal submit absensi" },
      { status: 500 }
    );
  }
}



// ✅ PUT: Absen pulang dengan endpoint {{API}}/absensi/{{companyId}}/{{userId}}
// export async function PUT(req: Request) {
//   const { token, companyId, error } = await getTokenAndCompanyId();
//   if (error) return error;
//    try {
//     // Ambil data user
//     const userRes = await axios.get(`${process.env.API}/member/me`, {
//       headers: { Authorization: `Bearer ${token}` },
//     });
//     const userId = userRes.data?.data?.id;
//     if (!userId) return NextResponse.json({ message: "User ID tidak ditemukan" }, { status: 400 });

//     const body = await req.json();
//     const now = body.waktuKeluar ?? new Date().toLocaleTimeString("en-GB", { hour12: false });

//     // Payload untuk absen pulang
//     const payload = {
//       waktuKeluar: now,
//       status_absensi: "Hadir",
//     };
//     console.log(`${process.env.API}/absensi/${companyId}/${userId}`)
//     // PUT ke endpoint baru
//     const apiRes = await axios.put(
//       `${process.env.API}/absensi/${companyId}/${userId}`,
//       payload,
//       {
//         headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
//       }
//     );
//     console.log(apiRes)
//     return NextResponse.json({
//       success: true,
//       data: apiRes.data ?? {},
//       message: "Absensi pulang berhasil",
//     });
//   } catch (err: any) {
//     console.error("PUT /api/absensi error:", err.response?.data || err.message);
//     return NextResponse.json(
//       {
//         success: false,
//         message: err.response?.data?.message || "Gagal melakukan absensi pulang",
//       },
//       { status: 500 }
//     );
//   }
// }


// PUT: Absen pulang otomatis berdasarkan absensi hari ini
export async function PUT(req: Request) {
  const { token, companyId, error } = await getTokenAndCompanyId();
  if (error) return error;

  try {
    const { searchParams } = new URL(req.url);
    const tanggal = searchParams.get("tanggal") || new Date().toISOString().split("T")[0];

    // Ambil user ID
    const userRes = await axios.get(`${process.env.API}/member/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const userId = userRes.data?.data?.id;
    if (!userId)
      return NextResponse.json({ message: "User ID tidak ditemukan" }, { status: 400 });

    // Ambil absensi hari ini
    const absensiRes = await axios.get(
      `${process.env.API}/absensi/${companyId}?userId=${userId}&tanggal=${tanggal}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const absensi = Array.isArray(absensiRes.data?.data) ? absensiRes.data.data[0] : absensiRes.data?.data;

    if (!absensi || !absensi.id) {
      return NextResponse.json(
        { success: false, message: "Belum ada absensi hari ini" },
        { status: 400 }
      );
    }

    if (absensi.waktuKeluar) {
      return NextResponse.json(
        { success: false, message: "Anda sudah absen pulang hari ini" },
        { status: 400 }
      );
    }

    const now = new Date().toLocaleTimeString("en-GB", { hour12: false });

    const payload = {
      waktuKeluar: now,
      status_absensi: "Hadir",
    };

    // PUT pulang menggunakan ID absensi otomatis
    const apiRes = await axios.put(
      `${process.env.API}/absensi/${companyId}/${absensi.id}`,
      payload,
      {
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      }
    );

    return NextResponse.json({
      success: true,
      data: apiRes.data ?? {},
      message: "Absensi pulang berhasil",
    });
  } catch (err: any) {
    console.error("PUT /api/absensi error:", err.response?.data || err.message);
    return NextResponse.json(
      {
        success: false,
        message: err.response?.data?.message || "Gagal melakukan absensi pulang",
      },
      { status: 500 }
    );
  }
}
