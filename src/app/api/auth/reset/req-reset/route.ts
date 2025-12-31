import { successResponse, errorResponse } from "@/lib/apiRespons";
import axios from "axios";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email } = body;

    if (!email) {
      return errorResponse("Email tidak ditemukan", 400);
    }

    const res = await axios.post(`${process.env.API}/auth/request-password`, { email });
    const token = res.data?.token;  
    return successResponse({message: "permintaan diterima", token }, 200);
  } catch (error: any) {
    console.error("Request Password Error:", error.response?.data || error.message);
    return errorResponse("Internal Server Error", 500);
  }
}
