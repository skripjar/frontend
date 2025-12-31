"use client";

import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import Flatpickr from "react-flatpickr";
import "flatpickr/dist/flatpickr.min.css";

interface StandUpItem {
  sprintId: string;
  id: string;
  userId: string;
  yesterday: string;
  today: string;
  blockers: string;
  date: string;
  createdAt: string;
}

interface Sprint {
  id: string;
  name: string;
}

const StandUp: React.FC = () => {
  const [standups, setStandups] = useState<StandUpItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [currentUser, setCurrentUser] = useState<{ id: string; firstName: string } | null>(null);

  const [form, setForm] = useState({
    sprintId: "",
    yesterday: "",
    today: "",
    blockers: "",
    date: "",
  });

  const [editingId, setEditingId] = useState<string | null>(null);
  const historyRef = useRef<HTMLDivElement>(null);

  const handleForm = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Load Sprints
  const loadSprints = async () => {
    try {
      const res = await axios.get("/api/sprint");
      setSprints(res.data?.data ?? []);
    } catch (err) {
      console.error("Sprint error:", err);
    }
  };

  // Load Standups
  const loadStandups = async () => {
    try {
      const res = await axios.get("/api/standup");
      setStandups(Array.isArray(res.data.data) ? res.data.data : []);
      setTimeout(() => {
        historyRef.current?.scrollTo({ top: historyRef.current.scrollHeight, behavior: "smooth" });
      }, 100);
    } catch (err) {
      console.error("Standup load error:", err);
    }
    setLoading(false);
  };

  // Load current logged-in user
  const loadCurrentUser = async () => {
    try {
      const res = await axios.get("/api/me");
      setCurrentUser(res.data.data.data);
    } catch (err) {
      console.error("Load user error:", err);
    }
  };

  useEffect(() => {
    const init = async () => {
      await Promise.all([loadSprints(), loadStandups(), loadCurrentUser()]);
    };
    init();
  }, []);

  // Submit Standup (Create or Update)
  const submitStandup = async () => {
    try {
      if (!form.sprintId || !form.date) {
        alert("Sprint dan Date wajib diisi");
        return;
      }

      if (editingId) {
        // Update via PUT body
        await axios.put("/api/standup", { standupId: editingId, ...form });
        setEditingId(null);
      } else {
        // Create
        await axios.post("/api/standup", form);
      }

      await loadStandups();
      setForm({ sprintId: "", yesterday: "", today: "", blockers: "", date: "" });
    } catch (err) {
      console.error("Submit error:", err);
      alert("Gagal submit standup. Cek console.");
    }
  };

  // Edit Standup
  const editStandup = (item: StandUpItem) => {
    setEditingId(item.id);
    setForm({
      sprintId: item.sprintId,
      yesterday: item.yesterday,
      today: item.today,
      blockers: item.blockers,
      date: item.date.split("T")[0],
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete Standup
  const deleteStandup = async (id: string) => {
    if (!confirm("Apakah kamu yakin ingin menghapus standup ini?")) return;

    try {
      // Delete via body
      await axios.delete("/api/standup", { data: { standupId: id } });
      await loadStandups();
    } catch (err) {
      console.error("Delete error:", err);
      alert("Gagal hapus standup. Cek console.");
    }
  };
const getSprintName = (id: string) => {
  return sprints.find(s => s.id === id)?.name || "-";
};

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-4">
      {/* LEFT FORM */}
      <div className="bg-white shadow-md border border-gray-100 rounded-xl p-6 transition hover:shadow-lg">
        <h5 className="text-xl font-bold mb-6 text-gray-800 flex items-center gap-2">
          📝 Daily Standup
        </h5>

        <div className="space-y-5">
          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-600">Sprint</label>
            <select
              name="sprintId"
              value={form.sprintId}
              onChange={handleForm}
              className="w-full p-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-primary-500 focus:bg-white transition"
            >
              <option value="">Pilih Sprint</option>
              {sprints.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          <textarea
            name="yesterday"
            placeholder="Apa yang kamu kerjakan kemarin?"
            value={form.yesterday}
            onChange={handleForm}
            className="w-full p-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-primary-500 focus:bg-white transition"
            rows={3}
          />

          <textarea
            name="today"
            placeholder="Apa yang akan kamu kerjakan hari ini?"
            value={form.today}
            onChange={handleForm}
            className="w-full p-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-primary-500 focus:bg-white transition"
            rows={3}
          />
       

          <textarea
            name="blockers"
            placeholder="Ada blockers?"
            value={form.blockers}
            onChange={handleForm}
            className="w-full p-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-red-400 focus:bg-white transition"
            rows={3}
          />

          <div className="space-y-1">
            <label className="text-sm font-semibold text-gray-600">Date</label>
            <Flatpickr
              value={form.date}
              onChange={([date]) =>
                setForm({ ...form, date: date ? date.toISOString().split("T")[0] : "" })
              }
              options={{ dateFormat: "Y-m-d" }}
              className="w-full p-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-primary-500 focus:bg-white transition"
            />
          </div>

          <button
            onClick={submitStandup}
            className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-semibold shadow-md transition active:scale-95"
          >
            {editingId ? "Update Standup" : "Submit Standup"}
          </button>
        </div>
      </div>

      {/* RIGHT HISTORY */}
      <div ref={historyRef} className="bg-white shadow-md border border-gray-100 rounded-xl p-6 hover:shadow-lg transition max-h-[500px] overflow-y-auto">
        <h5 className="text-xl font-bold mb-6 text-gray-800">📅 Standup History</h5>

        {loading ? (
          <p>Loading...</p>
        ) : standups.length === 0 ? (
          <p className="text-gray-500">Belum ada standup.</p>
        ) : (
        <div className="space-y-5 pr-2">
  {standups.map((item) => {
    const date = item.date?.split("T")[0];
    return (
      <div key={item.id} className="p-4 border rounded-xl bg-gray-50 hover:bg-gray-100 transition shadow-sm">
        <div className="flex justify-between mb-2">
          <span className="font-semibold text-primary-600">{currentUser?.firstName || "Unknown"}</span>
          <span className="text-sm text-gray-500">{date}</span>
        </div>

        <p><strong>Sprint:</strong> {getSprintName(item.sprintId)}</p>
        <p><strong>Yesterday:</strong> {item.yesterday}</p>
        <p><strong>Today:</strong> {item.today}</p>
        <p className="text-red-500 mt-1"><strong>Blockers:</strong> {item.blockers || "-"}</p>

        <div className="flex gap-2 mt-2">
          <button onClick={() => editStandup(item)} className="px-3 py-1 bg-yellow-400 text-white rounded hover:bg-yellow-500 transition">
            Edit
          </button>
          <button onClick={() => deleteStandup(item.id)} className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition">
            Delete
          </button>
        </div>
      </div>
    );
  })}
</div>

        )}
      </div>
    </div>
  );
};

export default StandUp;
