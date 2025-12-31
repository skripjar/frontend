import { NextResponse } from "next/server";
import { successResponse, errorResponse } from "@/lib/apiRespons";
import axios from "axios";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return errorResponse("Email dan password harus diisi!", 400);
    }

    const login = await axios.post(`${process.env.API}/auth/login`, {
      email,
      password,
    });

    const response = login.data?.data;
    console.log(!response?.accessToken || !response?.refreshToken)

    if (!response?.accessToken || !response?.refreshToken) {
      return errorResponse("Login gagal", 401);
    }

    // buat response JSON success
    const res =   successResponse({ message: "Login berhasil", user: response.user }, 200)
    
    // set cookies
    res.cookies.set("accessToken", response.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 15,  
    });

    res.cookies.set("refreshToken", response.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, 
    });

    return res;
  } catch (error: any) {
    const status = error?.response?.status || 500;
    const message =
      error?.response?.data?.message || "Internal Server Error";

    return errorResponse(message, status);
  }
}
