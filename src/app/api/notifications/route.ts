import { NextResponse } from "next/server";
import { cookies } from "next/headers";

// Mock notifications for now (since backend doesn't have notification model yet)
// In production, this would fetch from the backend API
const mockNotifications = [
    {
        id: "1",
        title: "Sprint 'Q1 Goals' akan berakhir",
        message: "Sprint akan berakhir dalam 2 hari. Pastikan semua task sudah selesai.",
        type: "warning",
        read: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 mins ago
    },
    {
        id: "2",
        title: "KPI Target tercapai!",
        message: "Selamat! KPI 'Penjualan Bulanan' sudah mencapai target 100%.",
        type: "success",
        read: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
    },
    {
        id: "3",
        title: "Absensi tercatat",
        message: "Kehadiran Anda hari ini sudah tercatat pada pukul 08:15.",
        type: "info",
        read: true,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(), // 8 hours ago
    },
    {
        id: "4",
        title: "Member baru bergabung",
        message: "John Doe telah bergabung ke tim Development.",
        type: "info",
        read: true,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
    },
];

export async function GET() {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("accessToken")?.value;

        if (!token) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        // In production, fetch from backend:
        // const res = await axios.get(`${process.env.API}/notifications`, {
        //   headers: { Authorization: `Bearer ${token}` },
        // });
        // return NextResponse.json({ success: true, data: res.data.data });

        // For now, return mock data
        return NextResponse.json({
            success: true,
            data: mockNotifications,
        });
    } catch (error: any) {
        console.error("Notifications error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to fetch notifications" },
            { status: 500 }
        );
    }
}

export async function PUT(req: Request) {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("accessToken")?.value;

        if (!token) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();

        // In production, update via backend:
        // await axios.put(`${process.env.API}/notifications/read-all`, body, {
        //   headers: { Authorization: `Bearer ${token}` },
        // });

        return NextResponse.json({
            success: true,
            message: "Notifications marked as read",
        });
    } catch (error: any) {
        console.error("Update notifications error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to update notifications" },
            { status: 500 }
        );
    }
}
