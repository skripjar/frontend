"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { useRouter, useParams } from "next/navigation";
import Flatpickr from "react-flatpickr";
import "flatpickr/dist/themes/material_blue.css";


interface EditSprint {
  sprintId: string;
}


const EditSprint: React.FC<EditSprint> = ({ sprintId }) => {
  const router = useRouter();
  
  const [loading, setLoading] = useState(false);
  const [denied, setDenied] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const [form, setForm] = useState({
    name: "",
    goal: "",
    description: "",
    startDate: undefined as Date | undefined,
    endDate: undefined as Date | undefined,
    status: "PLANNED",
    storyPoints: 0,
    progress: 0,
    companyId: "",
  });

  // INPUT HANDLER
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // LOAD PERMISSION + SPRINT DATA
  useEffect(() => {
    const load = async () => {
      try {
        // Cek permission
        const aksesRes = await axios.get("/api/akses");
        const permissions = aksesRes?.data?.paketData?.data?.permissions ?? [];
        const companyId = aksesRes?.data?.user?.companyId ?? "";

        if (!permissions.includes("EDIT_SPRINT")) {
          setDenied(true);
          setPageLoading(false);
          return;
        }

        // Load detail sprint
        const res = await axios.get(`/api/sprint/${sprintId}`);
        const sprint = res?.data?.data;
         setForm({
          name: sprint.name,
          goal: sprint.goal || "",
          description: sprint.description || "",
          startDate: sprint.startDate ? new Date(sprint.startDate) : undefined,
          endDate: sprint.endDate ? new Date(sprint.endDate) : undefined,
          status: sprint.status,
          storyPoints: sprint.storyPoints || 0,
          progress: sprint.progress || 0,
          companyId,
        });

        setPageLoading(false);
      } catch (err) {
        console.error(err);
        toast.error("Gagal memuat data sprint!");
        setPageLoading(false);
      }
    };

    load();
  }, [sprintId]);

  // SUBMIT UPDATE
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name || !form.startDate || !form.endDate) {
      toast.error("Nama dan tanggal wajib diisi!");
      return;
    }

    setLoading(true);

    try {
      await axios.put(`/api/sprint/${sprintId}`, {
        ...form,
        startDate: form.startDate.toISOString(),
        endDate: form.endDate.toISOString(),
      });
      
      toast.success("Sprint berhasil diperbarui!");

      setTimeout(() => router.push("/sprint"), 800);
    } catch (err) {
      console.error(err);
      toast.error("Gagal memperbarui sprint");
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return <p className="text-center text-gray-500">Memuat data...</p>;
  }

  if (denied) {
    return (
      <div className="p-10 text-center">
        <h2 className="text-xl font-semibold mb-3">Akses Ditolak</h2>
        <p>Paket Anda tidak memiliki izin untuk mengedit sprint.</p>
      </div>
    );
  }

  return (
    <div className="relative">
      <Toaster />

      <form onSubmit={handleSubmit}>
        <div className="trezo-card bg-white dark:bg-[#0c1427] p-5 rounded-md">
          <h2 className="text-xl font-semibold mb-4">Edit Sprint</h2>

          <div className="space-y-4">
            {/* NAMA */}
            <div>
              <label>Nama</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                className="w-full p-3 border rounded bg-white dark:bg-[#0c1427]"
              />
            </div>

            {/* GOAL */}
            <div>
              <label>Tujuan</label>
              <input
                type="text"
                name="goal"
                value={form.goal}
                onChange={handleChange}
                className="w-full p-3 border rounded bg-white dark:bg-[#0c1427]"
              />
            </div>

            {/* DESKRIPSI */}
            <div>
              <label>Deskripsi</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                className="w-full p-3 border rounded bg-white dark:bg-[#0c1427]"
              />
            </div>

            {/* START DATE */}
            <div>
              <label>Tanggal Mulai</label>
              <Flatpickr
                value={form.startDate ?? undefined}
                onChange={(dates) => setForm({ ...form, startDate: dates[0] })}
                options={{ dateFormat: "d-m-Y" }}
                className="w-full p-3 border rounded bg-white dark:bg-[#0c1427]"
              />
            </div>

            {/* END DATE */}
            <div>
              <label>Tanggal Selesai</label>
              <Flatpickr
                value={form.endDate ?? undefined}
                onChange={(dates) => setForm({ ...form, endDate: dates[0] })}
                options={{ dateFormat: "d-m-Y" }}
                className="w-full p-3 border rounded bg-white dark:bg-[#0c1427]"
              />
            </div>

            {/* STATUS */}
            <div>
              <label>Status</label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full p-3 border rounded bg-white dark:bg-[#0c1427]"
              >
                <option value="PLANNED">Direncanakan</option>
                <option value="IN_PROGRESS">Sedang Berjalan</option>
                <option value="DONE">Selesai</option>
              </select>
            </div>

            {/* POINTS */}
            <div>
              <label>Story Points</label>
              <input
                type="number"
                name="storyPoints"
                value={form.storyPoints}
                onChange={handleChange}
                className="w-full p-3 border rounded bg-white dark:bg-[#0c1427]"
              />
            </div>

            {/* PROGRESS */}
            <div>
              <label>Progress (%)</label>
              <input
                type="number"
                name="progress"
                value={form.progress}
                onChange={handleChange}
                className="w-full p-3 border rounded bg-white dark:bg-[#0c1427]"
              />
            </div>

            <input type="hidden" value={form.companyId} />
          </div>

          <div className="flex justify-end gap-3 mt-5">
            <button
              type="button"
              onClick={() => router.push("/sprint")}
              className="px-4 py-2 bg-danger-500 text-white rounded"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-primary-500 text-white rounded"
            >
              {loading ? "Memuat..." : "Simpan Perubahan"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default EditSprint;
