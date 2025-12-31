"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { useRouter } from "next/navigation";

const AddPermissionForm: React.FC = () => {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [denied, setDenied] = useState(false);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  // ===============================
  // HANDLE INPUT
  // ===============================
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ===============================
  // CEK AKSES USER
  // ===============================
  useEffect(() => {
    const loadAccessAndRoles = async () => {
      try {
        const aksesRes = await axios.get("/api/akses");
        const userPermissions =
          aksesRes?.data?.paketData?.data?.permissions ?? [];
        setPermissions(userPermissions);

        if (!userPermissions.includes("POST_MEMBER")) {
          setDenied(true);
        }
      } catch (err) {
        console.error("Load access error:", err);
      }
    };

    loadAccessAndRoles();
  }, []);

  // ===============================
  // SUBMIT PERMISSION BARU
  // ===============================
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!formData.name || !formData.description) {
        toast.error("⚠️ Semua field wajib diisi!");
        setLoading(false);
        return;
      }

      await axios.post("/api/permission", formData);

      toast.success("Permission berhasil ditambahkan!");

      setFormData({
        name: "",
        description: "",
      });

      setTimeout(() => {
        router.push("/permission");
      }, 3000);
    } catch (error) {
      console.error("Gagal menambah permission:", error);
      toast.error("❌ Terjadi kesalahan saat menyimpan data.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative">
      <Toaster position="top-right" reverseOrder={false} />

      {denied && (
        <div className="absolute inset-0 z-20 flex items-center justify-center">
          <div className="absolute inset-0 backdrop-blur-sm"></div>

          <div className="relative p-10 rounded-md text-center max-w-md mx-auto">
            <div className="w-20 h-20 flex items-center justify-center mb-4 mx-auto">
              <i className="material-symbols-outlined text-5xl text-gray-700 dark:text-gray-300">
                lock
              </i>
            </div>

            <h3 className="text-xl font-semibold mb-2 text-gray-800 dark:text-gray-100">
              Akses Ditolak
            </h3>

            <p className="text-gray-600 dark:text-gray-400 mb-4 text-sm">
              Paket Anda tidak memiliki izin untuk fitur ini.
              <br /> Silakan upgrade paket untuk membuka akses.
            </p>

            <button className="px-5 py-2 bg-primary-500 text-white rounded hover:bg-primary-600 transition">
              Upgrade Paket
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="trezo-card bg-white dark:bg-[#0c1427] mb-[25px] p-[20px] md:p-[25px] rounded-md">
          <div className="trezo-card-content">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[20px] md:gap-[25px]">
              <div className="sm:col-span-2">
                <label className="mb-[10px] text-black dark:text-white font-medium block">
                  Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="h-[55px] rounded-md text-black dark:text-white border border-gray-200 dark:border-[#172036] bg-white dark:bg-[#0c1427] px-[17px] block w-full outline-0 transition-all"
                  placeholder="Enter Permission Name"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-[10px] text-black dark:text-white font-medium block">
                  Description
                </label>
                <input
                  type="text"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className="h-[55px] rounded-md text-black dark:text-white border border-gray-200 dark:border-[#172036] bg-white dark:bg-[#0c1427] px-[17px] block w-full outline-0 transition-all"
                  placeholder="Enter Description"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="trezo-card mb-[25px]">
          <div className="trezo-card-content">
            <button
              type="button"
              className="font-medium inline-block rounded-md md:text-md mr-[15px] py-[12px] px-[22px] bg-danger-500 text-white hover:bg-danger-400"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="font-medium inline-block rounded-md md:text-md py-[12px] px-[22px] bg-primary-500 text-white hover:bg-primary-400"
            >
              <span className="inline-block relative pl-[29px]">
                <i className="material-symbols-outlined absolute left-0 top-1/2 -translate-y-1/2">
                  add
                </i>
                {loading ? "Loading..." : "Tambah Permission"}
              </span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default AddPermissionForm;
