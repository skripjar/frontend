"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { useRouter } from "next/navigation";

interface EditRoleFormProps {
  roleId: string; // ID role yang ingin diedit
}

const EditRoleForm: React.FC<EditRoleFormProps> = ({ roleId }) => {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });
  const [permissions, setPermissions] = useState<string[]>([]);
  const [denied, setDenied] = useState(false);

  // HANDLE INPUT
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // LOAD ACCESS PERMISSIONS
  useEffect(() => {
    const loadAccess = async () => {
      try {
        const res = await axios.get("/api/akses");
        const userPermissions = res?.data?.paketData?.data?.permissions ?? [];
        setPermissions(userPermissions);

        if (!userPermissions.includes("EDIT_ROLE")) {
          setDenied(true);
        }
      } catch (err) {
        console.error("Load access error:", err);
      }
    };

    loadAccess();
  }, []);

  // LOAD ROLE DATA
  useEffect(() => {
    if (!roleId) return;

    const loadRole = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`/api/roles/${roleId}`);
        const role = res.data?.data?.data;
          if (role) {
          setFormData({
            name: role.name || "", // fallback supaya controlled
            description: role.description || "",
          });
        }
      } catch (err) {
        console.error("Load role error:", err);
        toast.error("❌ Gagal memuat data role.");
      } finally {
        setLoading(false);
      }
    };

    loadRole();
  }, [roleId]);

  // SUBMIT FORM (UPDATE)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!formData.name || !formData.description) {
        toast.error("⚠️ Semua field wajib diisi!");
        setLoading(false);
        return;
      }

      await axios.put(`/api/roles/${roleId}`, formData);

      toast.success("✅ Role berhasil diperbarui!");
      setTimeout(() => router.push("/roles/"), 800);
    } catch (error) {
      console.error("Error submit:", error);
      toast.error("❌ Gagal memperbarui role.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative">
      <Toaster position="top-right" />

      {denied && (
        <div className="absolute inset-0 z-20 flex items-center justify-center">
          <div className="absolute inset-0 backdrop-blur-sm"></div>
          <div className="relative p-10 rounded-md text-center max-w-md mx-auto">
            <i className="material-symbols-outlined text-5xl text-gray-700 mb-4">
              lock
            </i>
            <h3 className="text-xl font-semibold mb-2">Akses Ditolak</h3>
            <p className="text-gray-600 mb-4 text-sm">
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
        <div className="trezo-card bg-white dark:bg-[#0c1427] mb-[25px] p-[20px] rounded-md">
          <div className="trezo-card-content">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[20px]">
              <div className="sm:col-span-2">
                <label className="mb-[10px] font-medium block">Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name || ""}
                  onChange={handleChange}
                  className="h-[55px] rounded-md border border-gray-300 px-4 w-full"
                  placeholder="Enter Name Role"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-[10px] font-medium block">Description</label>
                <input
                  type="text"
                  name="description"
                  value={formData.description || ""}
                  onChange={handleChange}
                  className="h-[55px] rounded-md border border-gray-300 px-4 w-full"
                  placeholder="Enter Description"
                />
              </div>
            </div>
          </div>

          <div className="trezo-card mt-4">
            <div className="trezo-card-content">
              <button
                type="button"
                className="mr-4 py-2 px-5 bg-danger-500 text-white rounded hover:bg-danger-400"
                onClick={() => router.back()}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="py-2 px-5 bg-primary-500 text-white rounded hover:bg-primary-400"
              >
                {loading ? "Loading..." : "Update Role"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default EditRoleForm;
