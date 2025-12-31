"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { useRouter } from "next/navigation";

interface EditPermissionFormProps {
  permissionId: string;
}

interface PermissionData {
  name: string;
  description: string;
}

const EditPermissionForm: React.FC<EditPermissionFormProps> = ({ permissionId }) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [denied, setDenied] = useState(false);
  const [permissions, setPermissions] = useState<string[]>([]);

  const [formData, setFormData] = useState<PermissionData>({
    name: "",
    description: "",
  });

  // ======================================================
  // LOAD DATA
  // ======================================================
  useEffect(() => {
    if (!permissionId) return;

    const loadData = async () => {
      try {
        setLoadingData(true);

        // Check user permission
        const aksesRes = await axios.get("/api/akses", { withCredentials: true });
        const userPermissions = aksesRes?.data?.paketData?.data?.permissions ?? [];
        setPermissions(userPermissions);

        if (!userPermissions.includes("EDIT_PERMISSION")) {
          setDenied(true);
          return;
        }

        // Fetch permission by ID
        const res = await axios.get(`/api/permission/${permissionId}`, {
          withCredentials: true,
        });
        const p = res.data?.data || res.data;
        console.log("Fetched permission:", p);
        setFormData({
          name: p?.name || "",
          description: p?.description || "",
        });
      } catch (err) {
        console.error(err);
        toast.error("Gagal memuat data permission");
      } finally {
        setLoadingData(false);
      }
    };

    loadData();
  }, [permissionId]);

  // ======================================================
  // HANDLE CHANGE
  // ======================================================
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ======================================================
  // HANDLE SUBMIT
  // ======================================================
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!formData.name || !formData.description) {
        toast.error("Nama dan deskripsi wajib diisi!");
        setLoading(false);
        return;
      }

      const res = await axios.put(`/api/permission/${permissionId}`, formData, {
        withCredentials: true,
      });

      if (res.data.success === false) {
        toast.error(res.data.message || "Gagal update permission");
      } else {
        toast.success("Permission berhasil diperbarui!");
        setTimeout(() => router.push("/permission"), 800);
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || "Terjadi kesalahan saat update");
    } finally {
      setLoading(false);
    }
  };

  // ======================================================
  // RENDER
  // ======================================================
  if (denied) {
    return (
      <div className="p-10 text-center bg-white dark:bg-[#0c1427] rounded-xl shadow-md">
        <i className="material-symbols-outlined text-6xl mb-4 text-red-500">lock</i>
        <h3 className="text-xl font-semibold">Akses Ditolak</h3>
        <p className="text-gray-500">Tidak ada izin EDIT_PERMISSION</p>
      </div>
    );
  }

  if (loadingData) {
    return (
      <div className="p-10 text-center bg-white dark:bg-[#0c1427] rounded-xl shadow-md animate-pulse">
        <p className="text-gray-600 dark:text-gray-300">Loading data permission...</p>
      </div>
    );
  }

  return (
    <>
      <Toaster position="top-right" />

      <form onSubmit={handleSubmit} className="max-w-md mx-auto">
        <div className="trezo-card bg-white dark:bg-[#0c1427] p-8 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-800">
          <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-8 tracking-wide">
            Edit Permission
          </h2>

          <div className="flex flex-col gap-6">
            {/* NAME */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="border border-gray-300 dark:border-gray-700 rounded-xl px-4 h-14 bg-white dark:bg-[#0f1529] focus:ring-2 focus:ring-primary-500 outline-none transition"
              />
            </div>

            {/* DESCRIPTION */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                className="border border-gray-300 dark:border-gray-700 rounded-xl px-4 py-3 bg-white dark:bg-[#0f1529] focus:ring-2 focus:ring-primary-500 outline-none transition resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-600 hover:bg-primary-700 text-white py-4 rounded-xl font-semibold shadow-lg transition disabled:opacity-50"
            >
              {loading ? "Updating..." : "Update Permission"}
            </button>
          </div>
        </div>
      </form>
    </>
  );
};

export default EditPermissionForm;
