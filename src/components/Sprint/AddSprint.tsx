"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { useRouter } from "next/navigation";
import Flatpickr from "react-flatpickr";
import "flatpickr/dist/themes/material_green.css"; // flatpickr style

const AddSprint: React.FC = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [denied, setDenied] = useState(false);
  const [permissions, setPermissions] = useState<string[]>([]);

  const [form, setForm] = useState({
    name: "",
    goal: "",
    description: "",
    startDate: "",
    endDate: "",
    status: "PLANNED",
    storyPoints: 0,
    progress: 0,
    companyId: "",
  });

  // HANDLE INPUT
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // HANDLE DATE CHANGE
  const handleStartDateChange = (date: Date[]) => {
    setForm((prev) => ({ ...prev, startDate: date[0]?.toISOString() || "" }));
  };

  const handleEndDateChange = (date: Date[]) => {
    setForm((prev) => ({ ...prev, endDate: date[0]?.toISOString() || "" }));
  };

  // LOAD PERMISSIONS + COMPANY ID
  useEffect(() => {
    const loadAccess = async () => {
      try {
        const res = await axios.get("/api/akses");
        const userPermissions = res?.data?.paketData?.data?.permissions ?? [];
        setPermissions(userPermissions);

        const companyId = res?.data?.user?.companyId ?? "";
        setForm((prev) => ({ ...prev, companyId }));

        if (!userPermissions.includes("POST_SPRINT")) {
          setDenied(true);
        }
      } catch (err) {
        console.error("Gagal memuat izin:", err);
      }
    };

    loadAccess();
  }, []);

  // SUBMIT SPRINT
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!form.name || !form.startDate || !form.endDate) {
        toast.error("⚠️ Nama, Tanggal Mulai, dan Tanggal Selesai wajib diisi!");
        setLoading(false);
        return;
      }

      await axios.post("/api/sprint", {
        ...form,
        storyPoints: Number(form.storyPoints),
        progress: Number(form.progress),
      });

      toast.success("Sprint berhasil dibuat!");

      // reset form
      setForm((prev) => ({
        name: "",
        goal: "",
        description: "",
        startDate: "",
        endDate: "",
        status: "PLANNED",
        storyPoints: 0,
        progress: 0,
        companyId: prev.companyId,
      }));

      setTimeout(() => {
        router.push("/sprint"); // redirect ke daftar sprint
      }, 800);
    } catch (err) {
      console.error(err);
      toast.error("❌ Gagal membuat sprint");
    } finally {
      setLoading(false);
    }
  };

  if (denied) {
    return (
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
            Paket Anda tidak memiliki izin fitur ini. Silakan tingkatkan paket.
          </p>

          <button className="px-5 py-2 bg-primary-500 text-white rounded hover:bg-primary-600 transition">
            Tingkatkan Paket
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <Toaster position="top-right" />

      <form onSubmit={handleSubmit}>
        <div className="trezo-card bg-white dark:bg-[#0c1427] mb-[25px] p-[20px] md:p-[25px] rounded-md">
          <h2 className="text-xl font-semibold mb-4">Buat Sprint</h2>

          <div className="space-y-4">
            <div>
              <label className="block mb-1 font-medium text-black dark:text-white">
                Nama
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Nama Sprint"
                className="w-full p-3 border rounded text-black dark:text-white bg-white dark:bg-[#0c1427] border-gray-200 dark:border-[#172036]"
              />
            </div>

            <div>
              <label className="block mb-1 font-medium text-black dark:text-white">
                Tujuan
              </label>
              <input
                type="text"
                name="goal"
                value={form.goal}
                onChange={handleChange}
                placeholder="Tujuan Sprint"
                className="w-full p-3 border rounded text-black dark:text-white bg-white dark:bg-[#0c1427] border-gray-200 dark:border-[#172036]"
              />
            </div>

            <div>
              <label className="block mb-1 font-medium text-black dark:text-white">
                Deskripsi
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Deskripsi Sprint"
                className="w-full p-3 border rounded text-black dark:text-white bg-white dark:bg-[#0c1427] border-gray-200 dark:border-[#172036]"
              />
            </div>

     {/* Tanggal Mulai */}
<div>
  <label className="block mb-1 font-medium text-black dark:text-white">
    Tanggal Mulai
  </label>
  <Flatpickr
    data-enable-time={false}
    value={form.startDate ? new Date(form.startDate) : ""}
    onChange={handleStartDateChange}
    options={{ dateFormat: "Y-m-d" }}
    className="w-full p-3 border rounded text-black dark:text-white bg-white dark:bg-[#0c1427] border-gray-200 dark:border-[#172036]"
  />
</div>

{/* Tanggal Selesai */}
<div>
  <label className="block mb-1 font-medium text-black dark:text-white">
    Tanggal Selesai
  </label>
  <Flatpickr
    data-enable-time={false}
    value={form.endDate ? new Date(form.endDate) : ""}
    onChange={handleEndDateChange}
    options={{ dateFormat: "Y-m-d" }}
    className="w-full p-3 border rounded text-black dark:text-white bg-white dark:bg-[#0c1427] border-gray-200 dark:border-[#172036]"
  />
</div>


            <div>
              <label className="block mb-1 font-medium text-black dark:text-white">
                Status
              </label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full p-3 border rounded text-black dark:text-white bg-white dark:bg-[#0c1427] border-gray-200 dark:border-[#172036]"
              >
                <option value="PLANNED">Direncanakan</option>
                <option value="IN_PROGRESS">Sedang Berjalan</option>
                <option value="DONE">Selesai</option>
              </select>
            </div>

            <div>
              <label className="block mb-1 font-medium text-black dark:text-white">
                Story Points
              </label>
              <input
                type="number"
                name="storyPoints"
                value={form.storyPoints}
                onChange={handleChange}
                className="w-full p-3 border rounded text-black dark:text-white bg-white dark:bg-[#0c1427] border-gray-200 dark:border-[#172036]"
              />
            </div>

            <div>
              <label className="block mb-1 font-medium text-black dark:text-white">
                Progress (%)
              </label>
              <input
                type="number"
                name="progress"
                value={form.progress}
                onChange={handleChange}
                className="w-full p-3 border rounded text-black dark:text-white bg-white dark:bg-[#0c1427] border-gray-200 dark:border-[#172036]"
              />
            </div>

            <input type="hidden" name="companyId" value={form.companyId} />
          </div>

          <div className="flex justify-end gap-3 mt-5">
            <button
              type="button"
              onClick={() => router.push("/sprint")}
              className="px-4 py-2 bg-danger-500 text-white rounded hover:bg-danger-600"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-primary-500 text-white rounded hover:bg-primary-600"
            >
              {loading ? "Memuat..." : "Simpan Sprint"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default AddSprint;
