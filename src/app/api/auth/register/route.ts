import { successResponse, errorResponse } from "@/lib/apiRespons";
import axios from "axios";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { firstName, lastName, email, password, companyName } = body;

    if (!firstName || !lastName || !email || !password || !companyName) {
      return errorResponse("semua field tidak boleh kosong!", 400);
    }

    const register = await axios.post(`${process.env.API}/auth/register`, {
      firstName,
      lastName,
      email,
      password,
      companyName,
    });

    const dataUser = register.data?.data;

    if (!dataUser) {
      return errorResponse("Response backend tidak sesuai", 500);
    }

    const responseRegister = {
      id: dataUser.id,
      firstName: dataUser.firstName,
      lastName: dataUser.lastName,
      email: dataUser.email,
      role: dataUser?.role,
      companyName: dataUser?.companyName,
      verificationEmailToken: dataUser.verificationEmailToken,
    };

    return successResponse(
      { message: "Register Berhasil!", data: responseRegister },
      200
    );
  } catch (error: any) {
    const message = error.response?.data?.message || "Register Gagal";
    return errorResponse(message, 500);
  }
}
