"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { useRouter } from "next/navigation";
interface EditDepedensiFormProps {
  departementId: string;
}

const EditDepedensiForm: React.FC<EditDepedensiFormProps> = ({ departementId }) => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [denied, setDenied] = useState(false);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const router= useRouter();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    companyId: "",
    departementId: departementId,
  });

  // HANDLE INPUT
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // LOAD PERMISSION + COMPANY ID + DATA EXISTING
  useEffect(() => {
    const loadAccessAndData = async () => {
      try {
        const aksesRes = await axios.get("/api/akses");
        const userPermissions =
          aksesRes?.data?.paketData?.data?.permissions ?? [];
        setPermissions(userPermissions);

        const companyId = aksesRes?.data?.user?.companyId ?? "";

        if (!userPermissions.includes("EDIT_DEPARTMENT")) {
          setDenied(true);
          setInitialLoading(false);
          return;
        }

        setFormData((prev) => ({
          ...prev,
          companyId: companyId,
        }));

        // FETCH data depedensi by ID
        const res = await axios.get(`/api/department/${departementId}`);
        const data = res.data?.data?.data || res.data;
        setFormData((prev) => ({
          ...prev,
          name: data.name || "",
          description: data.description || "",
        }));
      } catch (err) {
        console.error("Load access or data error:", err);
        toast.error("Gagal memuat data depedensi");
      } finally {
        setInitialLoading(false);
      }
    };

    loadAccessAndData();
  }, [departementId]);

  // SUBMIT UPDATE DEPEDENSI
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      if (!formData.name || !formData.description) {
        toast.error("⚠️ Semua field wajib diisi!");
        setLoading(false);
        return;
      }

      await axios.put(`/api/department/${departementId}`, formData);

      toast.success("Depedensi berhasil diperbarui!");
      // Delay sedikit agar toast sempat muncul
setTimeout(() => {
  router.push("/members/team-members/");
}, 800);
    } catch (error) {
      console.error("Gagal:", error);
      toast.error("Terjadi kesalahan saat menyimpan data.");
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return <p className="text-center text-gray-500">Loading...</p>;
  }

  return (
    <div className="relative">
      <Toaster position="top-right" />

      {/* BLOCK ACCESS */}
      {denied && (
        <div className="absolute inset-0 z-20 flex items-center justify-center">
          <div className="absolute inset-0 backdrop-blur-sm"></div>

          <div className="relative p-10 rounded-md text-center max-w-md mx-auto">
            <i className="material-symbols-outlined text-5xl text-gray-700 dark:text-gray-300 mb-4">
              lock
            </i>

            <h3 className="text-xl font-semibold mb-2 text-gray-800 dark:text-gray-100">
              Akses Ditolak
            </h3>

            <p className="text-gray-600 dark:text-gray-400 mb-4 text-sm">
              Paket Anda tidak memiliki izin fitur ini. Silakan upgrade paket.
            </p>

            <button className="px-5 py-2 bg-primary-500 text-white rounded hover:bg-primary-600 transition">
              Upgrade Paket
            </button>
          </div>
        </div>
      )}

      {/* FORM */}
      <form onSubmit={handleSubmit}>
        <div className="trezo-card bg-white dark:bg-[#0c1427] mb-[25px] p-[20px] md:p-[25px] rounded-md">
          <div className="trezo-card-content">
            <div className="mb-[20px]">
              <label className="mb-[10px] text-black dark:text-white font-medium block">
                Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="h-[55px] rounded-md text-black dark:text-white border border-gray-200 dark:border-[#172036] bg-white dark:bg-[#0c1427] px-[17px] w-full"
                placeholder="Nama Depedensi"
              />
            </div>

            <div className="mb-[20px]">
              <label className="mb-[10px] text-black dark:text-white font-medium block">
                Description
              </label>
              <input
                type="text"
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="h-[55px] rounded-md text-black dark:text-white border border-gray-200 dark:border-[#172036] bg-white dark:bg-[#0c1427] px-[17px] w-full"
                placeholder="Deskripsi"
              />
            </div>

            <input type="hidden" name="companyId" value={formData.companyId} />
            <input type="hidden" name="departementId" value={formData.departementId} />
          </div>
        </div>

        <div className="trezo-card mb-[25px]">
          <div className="trezo-card-content">
            <button
              type="button"
              className="font-medium inline-block rounded-md mr-[15px] py-[12px] px-[22px] bg-danger-500 text-white"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="font-medium inline-block rounded-md py-[12px] px-[22px] bg-primary-500 text-white hover:bg-primary-400"
            >
              {loading ? "Loading..." : "Update Depedensi"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default EditDepedensiForm;
