"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { toast } from "sonner";

export default function SignInForm() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const resData = await axios.post("/api/auth/login", form);
      
      if (resData.data?.user.status === true) {
        toast.success("Login berhasil");
        router.push("/dashboard");
      } else if (resData.data?.user.status === false){
         toast.warning("Akun belum diverifikasi", {
          action: {
            label: "Verifikasi",
            onClick: () => router.push("/authentication/resend-code"),
          },
        });
      }else {
        toast.error(resData.data?.message || "Login gagal");
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        toast.warning(err.response?.data?.message);
      } else {
        toast.warning("Terjadi kesalahan pada server");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-main-content bg-white dark:bg-[#0a0e19] py-[60px] md:py-[80px] lg:py-[135px]">
      <div className="mx-auto px-[12.5px] md:max-w-[720px] lg:max-w-[960px] xl:max-w-[1255px]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-[25px] items-center">
          <div className="order-2 lg:order-1 rounded-[25px]">
            <Image
              src="/images/sign-in.jpg"
              alt="sign-in-image"
              className="rounded-[25px]"
              width={646}
              height={804}
            />
          </div>

          <div className="order-1 lg:order-2 xl:pl-[90px] 2xl:pl-[120px]">
            <h1>HelloKPI</h1>
            <div className="my-[17px] md:my-[25px]">
              <h1 className="font-semibold text-2xl mb-2">
                Welcome back to Hello KPI Dashboard Pelanggan!
              </h1>
              
            </div>

            <form onSubmit={handleSubmit}>
              <div className="mb-[15px]">
                <label className="block mb-2 text-black dark:text-white font-medium">
                  Email
                </label>
                <input
                  type="text"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="example@hellokpi.my.id"
                  className="h-[55px] rounded-md border border-gray-200 dark:border-[#172036] bg-white dark:bg-[#0c1427] px-4 w-full text-black dark:text-white outline-none focus:border-primary-500"
                />
              </div>

              <div className="mb-[15px] relative">
                <label className="block mb-2 text-black dark:text-white font-medium">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Type password"
                  className="h-[55px] rounded-md border border-gray-200 dark:border-[#172036] bg-white dark:bg-[#0c1427] px-4 w-full text-black dark:text-white outline-none focus:border-primary-500"
                />
              </div>

              <Link
                href="/authentication/forgot-password"
                className="inline-block text-primary-500 font-semibold hover:underline"
              >
                Lupa Password?
              </Link>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-5 py-3 rounded-md text-white bg-primary-500 hover:bg-primary-400 transition-all font-medium"
              >
                {loading ? "Processing..." : "Sign In"}
              </button>
            </form>

            <p className="mt-5">
              Belum punya akun?{" "}
              <Link
                href="/authentication/sign-up"
                className="text-primary-500 font-semibold hover:underline"
              >
                Registrasi
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
