"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { useRouter } from "next/navigation";
const AddRoleForm: React.FC = () => {
    const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  // Tambahan state
  const [standups, setStandups] = useState<any[]>([]);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [denied, setDenied] = useState(false);

  // ============================
  // HANDLE INPUT
  // ============================
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ============================
  // LOAD ACCESS PERMISSIONS
  // ============================
  useEffect(() => {
    const loadAccessAndRoles = async () => {
      try {
        const aksesRes = await axios.get("/api/akses");

        const userPermissions =
          aksesRes?.data?.paketData?.data?.permissions ?? [];

        setPermissions(userPermissions);

        if (!userPermissions.includes("POST_ROLE")) {
          setDenied(true);
        }
      } catch (err) {
        console.error("Load access error:", err);
      }
    };

    loadAccessAndRoles();
  }, []);

  // ============================
  // LOAD DATA USER + STANDUPS
  // ============================
  useEffect(() => {
    const loadStandups = async () => {
      try {
        setLoading(true);

        const userRes = await fetch("http://localhost:5100/api/v1/member/me", {
          credentials: "include",
        });

        const user = await userRes.json();
        const companyId = user.data?.companyId;

        if (!companyId) {
          setStandups([]);
          return;
        }

        const res = await fetch(
          `http://localhost:5100/api/v1/standup/${companyId}`,
          { credentials: "include" }
        );

        const data = await res.json();

        setStandups(Array.isArray(data?.data) ? data.data : []);
      } catch (err) {
        console.error("Load error:", err);
      } finally {
        setLoading(false);
      }
    };

    loadStandups();
  }, []);

  // ============================
  // SUBMIT FORM
  // ============================
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!formData.name || !formData.description) {
        toast.error("⚠️ Semua field wajib diisi!");
        setLoading(false);
        return;
      }

      const res = await axios.post("/api/roles", formData);

      toast.success("✅ Role berhasil ditambahkan!");
      setFormData({ name: "", description: "" });

      setTimeout(() => {
        router.push("/roles/"); // redirect setelah 800ms
      }, 800);

    } catch (error) {
      console.error("Error submit:", error);
      toast.error("❌ Gagal menambah role.");
    } finally {
      setLoading(false);
    }
  };

  // ============================
  // RENDER
  // ============================
  return (
    <div className="relative">
       <Toaster position="top-right" /> 
      {/* MODAL AKSES DITOLAK */}
      {denied && (
        <div className="absolute inset-0 z-20 flex items-center justify-center">
          <div className="absolute inset-0 backdrop-blur-sm"></div>

          <div className="relative p-10 rounded-md text-center max-w-md mx-auto">
            <div className="w-20 h-20 flex items-center justify-center mb-4 mx-auto">
              <i className="material-symbols-outlined text-5xl text-gray-700">
                lock
              </i>
            </div>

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

      {/* FORM */}
      <form onSubmit={handleSubmit}>
        <div className="trezo-card bg-white dark:bg-[#0c1427] mb-[25px] p-[20px] rounded-md">
          <div className="trezo-card-content">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[20px]">
              <div className="sm:col-span-2">
                <label className="mb-[10px] font-medium block">Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="h-[55px] rounded-md border border-gray-300 px-4 w-full"
                  placeholder="Enter Name Role"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-[10px] font-medium block">
                  Description
                </label>
                <input
                  type="text"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className="h-[55px] rounded-md border border-gray-300 px-4 w-full"
                  placeholder="Enter Description"
                />
              </div>
            </div>
          </div>

            {/* BUTTONS */}
        <div className="trezo-card mt-4">
          <div className="trezo-card-content">
            <button
              type="button"
              className="mr-4 py-2 px-5 bg-danger-500 text-white rounded hover:bg-danger-400"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="py-2 px-5 bg-primary-500 text-white rounded hover:bg-primary-400"
            >
              {loading ? "Loading..." : "Tambah Roles"}
            </button>
          </div>
        </div>
        </div>

      

       </form>
    </div>
  );
};

export default AddRoleForm;
