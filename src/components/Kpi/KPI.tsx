"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import Swal from "sweetalert2";

interface Sprint {
  id: string;
  name: string;
}

interface KpiItem {
  id: string;
  sprintId: string;
  userId: string;
  title: string;
  description: string;
  target: number;
  achieved: number;
  date: string;
  createdBy: string;
  createdAt: string;
}

const KPI: React.FC = () => {
  const [kpis, setKpis] = useState<KpiItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [sprints, setSprints] = useState<Sprint[]>([]);

  // Permission state
  const [permissions, setPermissions] = useState<string[]>([]);
  const [denied, setDenied] = useState(false);
  const [permLoading, setPermLoading] = useState(true);

  const [userId, setUserId] = useState("");

  const [form, setForm] = useState({
    sprintId: "",
    title: "",
    description: "",
    target: "",
    achieved: "",
    date: "",
  });

  // NEW STATE for edit mode
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleForm = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const loadUserFromToken = async () => {
    try {
      const res = await fetch("/api/me", { credentials: "include" });
      const data = await res.json();
      setUserId(data?.data?.data?.id || "");
    } catch {
      console.log("Gagal decode token user");
    }
  };

  const loadSprints = async () => {
    try {
      const res = await axios.get("/api/sprint");
      const list = res?.data?.data ?? [];
      setSprints(list);
    } catch {
      console.log("Sprint gagal dimuat");
    }
  };

  const loadPermissions = async () => {
    try {
      const aksesRes = await axios.get("/api/akses");
      const userPermissions =
        aksesRes?.data?.paketData?.data?.permissions ?? [];

      setPermissions(userPermissions);

      if (!userPermissions.includes("GET_KPI")) {
        setDenied(true);
      }
    } catch (err) {
      console.error("Gagal mengambil permission:", err);
    } finally {
      setPermLoading(false);
    }
  };

  const loadKpis = async () => {
    try {
      setLoading(true);

      const userRes = await fetch("http://localhost:5100/api/v1/member/me", {
        credentials: "include",
      });

      const user = await userRes.json();
      const companyId = user.data?.companyId;

      const res = await fetch(`http://localhost:5100/api/v1/kpi/${companyId}`, {
        credentials: "include",
      });

      const data = await res.json();

      const items = Array.isArray(data.data) ? data.data : data;

      setKpis(Array.isArray(items) ? items : []);
    } catch (e) {
      console.log("Load KPI error:", e);
      setKpis([]);
    } finally {
      setLoading(false);
    }
  };

  const submitKpi = async () => {
    try {
      const userRes = await fetch("http://localhost:5100/api/v1/member/me", {
        credentials: "include",
      });
      const user = await userRes.json();
      const companyId = user.data?.companyId;

      const body = {
        sprintId: form.sprintId,
        userId,
        title: form.title,
        description: form.description,
        target: Number(form.target),
        achieved: Number(form.achieved),
        date: form.date,
        createdBy: userId,
      };

      await fetch(`http://localhost:5100/api/v1/kpi/${companyId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        credentials: "include",
      });

      await loadKpis();

      setForm({
        sprintId: "",
        title: "",
        description: "",
        target: "",
        achieved: "",
        date: "",
      });
    } catch (err) {
      console.error("Submit KPI error:", err);
    }
  };

  // =============================
  // NEW: EDIT FUNCTION
  // =============================
  const startEdit = (item: KpiItem) => {
    setEditingId(item.id);
    setForm({
      sprintId: item.sprintId,
      title: item.title,
      description: item.description,
      target: String(item.target),
      achieved: String(item.achieved),
      date: item.date.split("T")[0],
    });
  };

  const updateKpi = async () => {
    try {
      const userRes = await fetch("http://localhost:5100/api/v1/member/me", {
        credentials: "include",
      });
      const user = await userRes.json();
      const companyId = user.data?.companyId;

      const body = {
        sprintId: form.sprintId,
        userId,
        title: form.title,
        description: form.description,
        target: Number(form.target),
        achieved: Number(form.achieved),
        date: form.date,
        updatedBy: userId,
      };

      await fetch(`http://localhost:5100/api/v1/kpi/${companyId}/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        credentials: "include",
      });

      await loadKpis();

      setEditingId(null);
      setForm({
        sprintId: "",
        title: "",
        description: "",
        target: "",
        achieved: "",
        date: "",
      });
    } catch (err) {
      console.error("Update KPI error:", err);
    }
  };

  // =============================
  // NEW: DELETE FUNCTION
  // =============================
const deleteKpi = async (id: string) => {
  const confirm = await Swal.fire({
    title: "Hapus KPI?",
    text: "Data yang terhapus tidak bisa dikembalikan.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Ya, hapus",
    cancelButtonText: "Batal",
    reverseButtons: true,
  });

  if (!confirm.isConfirmed) return;

  try {
    const userRes = await fetch("http://localhost:5100/api/v1/member/me", {
      credentials: "include",
    });
    const user = await userRes.json();
    const companyId = user.data?.companyId;

    await fetch(`http://localhost:5100/api/v1/kpi/${companyId}/${id}`, {
      method: "DELETE",
      credentials: "include",
    });

    await loadKpis();

    Swal.fire({
      title: "Berhasil!",
      text: "KPI berhasil dihapus.",
      icon: "success",
      timer: 1500,
      showConfirmButton: false,
    });

  } catch (err) {
    console.error("Delete KPI error:", err);

    Swal.fire({
      title: "Gagal",
      text: "Terjadi kesalahan saat menghapus data.",
      icon: "error",
    });
  }
};


  useEffect(() => {
    loadPermissions();
    loadUserFromToken();
    loadSprints();
  }, []);

  useEffect(() => {
    if (!permLoading && !denied) {
      loadKpis();
    }
  }, [permLoading, denied]);

  if (permLoading) return <p className="text-center text-gray-500">Loading...</p>;

  return (
    <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-6">

      {denied && (
        <div className="absolute inset-0 backdrop-blur-sm flex items-center justify-center z-20">
          <div className="bg-white dark:bg-[#0c1427] p-6 rounded shadow-md text-center">
            <h3 className="text-lg font-semibold text-red-500">Akses Ditolak</h3>
            <p className="text-gray-500 text-sm mt-2">Upgrade paket untuk akses fitur ini</p>
          </div>
        </div>
      )}

      {/* LEFT FORM */}
      <div className="trezo-card bg-white dark:bg-[#0c1427] p-6 rounded-md">
        <h5 className="text-lg font-semibold mb-4">{editingId ? "Edit KPI" : "Tambah KPI"}</h5>
        <div className="space-y-4">

          <select
            name="sprintId"
            value={form.sprintId}
            onChange={handleForm}
            className="w-full p-3 border rounded dark:bg-[#15203c]"
          >
            <option value="">Pilih Sprint</option>
            {sprints.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <input
            name="title"
            placeholder="Judul KPI"
            value={form.title}
            onChange={handleForm}
            className="w-full p-3 border rounded dark:bg-[#15203c]"
          />

          <textarea
            name="description"
            placeholder="Deskripsi KPI"
            value={form.description}
            onChange={handleForm}
            rows={3}
            className="w-full p-3 border rounded dark:bg-[#15203c]"
          />

          <input
            name="target"
            type="number"
            placeholder="Target"
            value={form.target}
            onChange={handleForm}
            className="w-full p-3 border rounded dark:bg-[#15203c]"
          />

          <input
            name="achieved"
            type="number"
            placeholder="Achieved"
            value={form.achieved}
            onChange={handleForm}
            className="w-full p-3 border rounded dark:bg-[#15203c]"
          />

          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleForm}
            className="w-full p-3 border rounded dark:bg-[#15203c]"
          />

          <button
            onClick={editingId ? updateKpi : submitKpi}
            className="w-full py-2 bg-primary-500 text-white rounded hover:bg-primary-600 transition"
          >
            {editingId ? "Update KPI" : "Submit KPI"}
          </button>

          {editingId && (
            <button
              onClick={() => {
                setEditingId(null);
                setForm({ sprintId: "", title: "", description: "", target: "", achieved: "", date: "" });
              }}
              className="w-full py-2 border rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition"
            >
              Batal Edit
            </button>
          )}
        </div>
      </div>

      {/* RIGHT LIST */}
      <div className="trezo-card bg-white dark:bg-[#0c1427] p-6 rounded-md">
        <h5 className="text-lg font-semibold mb-4">Data KPI</h5>

        {loading ? (
          <p>Loading...</p>
        ) : kpis.length === 0 ? (
          <p className="text-gray-500">Belum ada KPI.</p>
        ) : (
          <div className="space-y-4">
            {kpis.map((item) => (
              <div key={item.id} className="border p-4 rounded bg-gray-50 dark:bg-[#15203c]">
                <strong>{item.title}</strong>
                <div className="text-sm text-gray-400">{item.date.split("T")[0]}</div>
                <p>{item.description}</p>
                <p>🎯 Target: {item.target}</p>
                <p>🔥 Achieved: {item.achieved}</p>

                <div className="flex gap-3 mt-3">
                  <button
                    onClick={() => startEdit(item)}
                    className="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600 transition"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => deleteKpi(item.id)}
                    className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default KPI;
