import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import axios from "axios";

const API_URL = process.env.API || "http://localhost:5000/api/v1";

export async function GET() {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("accessToken")?.value;

        if (!token) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const res = await axios.get(`${API_URL}/notification`, {
            headers: { Authorization: `Bearer ${token}` },
        });

        return NextResponse.json({
            success: true,
            data: res.data.data || [],
        });
    } catch (error: unknown) {
        console.error("Notifications error:", error);

        // Return empty array if backend not available yet
        return NextResponse.json({
            success: true,
            data: [],
        });
    }
}

export async function PUT(req: Request) {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("accessToken")?.value;

        if (!token) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        await axios.put(`${API_URL}/notification/read-all`, {}, {
            headers: { Authorization: `Bearer ${token}` },
        });

        return NextResponse.json({
            success: true,
            message: "Notifications marked as read",
        });
    } catch (error: unknown) {
        console.error("Update notifications error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to update notifications" },
            { status: 500 }
        );
    }
}
