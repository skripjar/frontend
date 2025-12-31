"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Dialog, DialogBackdrop, DialogPanel } from "@headlessui/react";
import Swal from "sweetalert2";

interface Sprint {
  id: string;
  name: string;
  goal?: string;
  description?: string;
  startDate: string;
  endDate: string;
  status: "PLANNED" | "IN_PROGRESS" | "DONE";
  storyPoints?: number;
  progress?: number;
  createdBy: string;
  companyId: string;
  createdAt: string;
  updatedAt: string;
}

const SprintList: React.FC = () => {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [loading, setLoading] = useState(true);

  const [permissions, setPermissions] = useState<string[]>([]);
  const [denied, setDenied] = useState(false);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isLocked, setIsLocked] = useState(false);

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(10);

  const [search, setSearch] = useState<string>("");

  const [form, setForm] = useState({
    name: "",
    goal: "",
    description: "",
    startDate: "",
    endDate: "",
    status: "PLANNED",
    storyPoints: 0,
    progress: 0,
  });

  const handleForm = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // =============================
  // PERMISSION CHECK
  // =============================
  useEffect(() => {
    const loadPermissions = async () => {
      try {
        const aksesRes = await axios.get("/api/akses");
        const userPermissions =
          aksesRes?.data?.paketData?.data?.permissions ?? [];

        setPermissions(userPermissions);

        if (!userPermissions.includes("GET_SPRINT")) {
          setDenied(true);
          setLoading(false);
        }

        if (!userPermissions.includes("POST_SPRINT")) {
          setIsLocked(true);
        }
      } catch (err) {
        console.error("Gagal mengambil permission:", err);
      }
    };

    loadPermissions();
  }, []);

  // =============================
  // FETCH SPRINTS
  // =============================
  const loadSprints = async () => {
    try {
      const res = await axios.get("/api/sprint");
      const data = res.data;
      setSprints(Array.isArray(data.data) ? data.data : []);
    } catch (err) {
      console.error("Failed to load sprints:", err);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (!denied && permissions.length > 0) {
      loadSprints();
    }
  }, [permissions, denied]);

  useEffect(() => {
    setCurrentPage(1);
  }, [sprints, search, itemsPerPage]);

  // =============================
  // CREATE SPRINT
  // =============================
  const submitSprint = async () => {
    try {
      const formatISO = (date: string) => {
        if (!date) return null;
        return new Date(`${date}T00:00:00.000Z`).toISOString();
      };

      await axios.post("/api/sprint", {
        ...form,
        startDate: formatISO(form.startDate),
        endDate: formatISO(form.endDate),
        storyPoints: Number(form.storyPoints),
        progress: Number(form.progress),
      });

      loadSprints();
      setOpen(false);
    } catch (err) {
      console.error("Error creating sprint:", err);
    }
  };

  // =============================
  // DELETE SPRINT
  // =============================
  
const handleDeleteSprint = async (id: string) => {
  Swal.fire({
    title: "Hapus Sprint?",
    text: "Sprint yang dihapus tidak dapat dikembalikan.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: "Ya, hapus!",
    cancelButtonText: "Batal",
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        setDeletingId(id);

        const loadingSwal = Swal.fire({
          title: "Menghapus...",
          text: "Mohon tunggu",
          allowOutsideClick: false,
          didOpen: () => Swal.showLoading(),
        });

        await axios.delete(`/api/sprint/${id}`);

        await loadSprints();

        Swal.fire({
          title: "Berhasil!",
          text: "Sprint berhasil dihapus.",
          icon: "success",
          timer: 1500,
        });
      } catch (err) {
        console.error("Gagal menghapus sprint:", err);
        Swal.fire({
          title: "Gagal!",
          text: "Terjadi kesalahan saat menghapus sprint.",
          icon: "error",
        });
      } finally {
        setDeletingId(null);
      }
    }
  });
};


  // =============================
  // EDIT SPRINT ROUTE
  // =============================
  const handleEditSprint = (id: string) => {
    router.push(`/sprint/${id}/edit-sprint`);
  };

  // =============================
  // FILTER & PAGINATION
  // =============================
  const filteredSprints = sprints.filter(
    (sprint) =>
      sprint.name.toLowerCase().includes(search.toLowerCase()) ||
      sprint.goal?.toLowerCase().includes(search.toLowerCase()) ||
      sprint.description?.toLowerCase().includes(search.toLowerCase())
  );

  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const current = filteredSprints.slice(indexOfFirst, indexOfLast);

  const totalPages = Math.ceil(filteredSprints.length / itemsPerPage);

  if (loading) {
    return <p className="text-center text-gray-500">Loading...</p>;
  }

  return (
    <>
      <div className="relative trezo-card bg-white dark:bg-[#0c1427] mb-6 p-6 rounded-md">
        {denied && (
          <div className="absolute inset-0 z-20 flex items-center justify-center">
            <div className="absolute inset-0 backdrop-blur-sm"></div>
            <div className="relative p-10 rounded-md text-center max-w-md mx-auto">
              <i className="material-symbols-outlined text-5xl text-gray-700 dark:text-gray-300">
                lock
              </i>
              <h3 className="text-xl font-semibold mb-2">Akses Ditolak</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">
                Paket Anda tidak memiliki izin untuk fitur ini.
              </p>
              <button className="px-5 py-2 bg-primary-500 text-white rounded">
                Upgrade Paket
              </button>
            </div>
          </div>
        )}

        {/* HEADER */}
        <div className="flex flex-col md:flex-row items-center justify-between mb-4 gap-2">
          <h5 className="text-lg font-semibold">Sprint List</h5>

          <div className="flex gap-2 items-center">
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="p-2 border rounded"
            />

            <select
              value={itemsPerPage}
              onChange={(e) => setItemsPerPage(Number(e.target.value))}
              className="p-2 border rounded"
            >
              <option value={10}>10</option>
              <option value={30}>30</option>
              <option value={50}>50</option>
            </select>

            <a
              href="/sprint/add-sprint"
              className={`px-4 py-2 border border-primary-500 text-primary-500 rounded hover:bg-primary-500 hover:text-white ${
                isLocked && "opacity-40 cursor-not-allowed"
              }`}
            >
              Add Sprint
            </a>
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 dark:bg-[#15203c]">
                <th className="p-2">Name</th>
                <th className="p-2">Goal</th>
                <th className="p-2">Start</th>
                <th className="p-2">End</th>
                <th className="p-2">Status</th>
                <th className="p-2">Story Points</th>
                <th className="p-2">Progress</th>
                <th className="p-2">Action</th>
              </tr>
            </thead>

            <tbody>
              {current.map((sprint) => {
                const start = sprint.startDate?.split("T")[0] ?? "-";
                const end = sprint.endDate?.split("T")[0] ?? "-";

                return (
                  <tr key={sprint.id} className="border-b dark:border-gray-800">
                    <td className="p-2">{sprint.name}</td>
                    <td className="p-2">{sprint.goal}</td>
                    <td className="p-2">{start}</td>
                    <td className="p-2">{end}</td>
                    <td className="p-2">{sprint.status}</td>
                    <td className="p-2">{sprint.storyPoints}</td>
                    <td className="p-2">{sprint.progress}%</td>

                    {/* ACTION BUTTONS */}
                    <td className="px-[20px] py-[15px] border-b dark:border-[#172036]">
                      <div className="flex items-center gap-[9px]">

                        {/* VIEW */}
                        <Link
                          href={`/sprint/${sprint.id}`}
                          className={`${
                            isLocked
                              ? "pointer-events-none text-gray-400"
                              : "text-primary-500"
                          }`}
                          title="View"
                        >
                          <i className="material-symbols-outlined">visibility</i>
                        </Link>

                        {/* EDIT */}
                        <button
                          type="button"
                          onClick={() => handleEditSprint(sprint.id)}
                          className="text-primary-500 hover:underline"
                          disabled={isLocked}
                          title="Edit"
                        >
                          <i className="material-symbols-outlined">edit</i>
                        </button>

                        {/* DELETE */}
                   <button
  type="button"
  className={`text-danger-500 ${isLocked || deletingId === sprint.id
    ? "cursor-not-allowed opacity-50"
    : ""
  }`}
  onClick={() => handleDeleteSprint(sprint.id)}
  title="Delete"
>
  {deletingId === sprint.id ? (
    <i className="material-symbols-outlined animate-spin">autorenew</i>
  ) : (
    <i className="material-symbols-outlined">delete</i>
  )}
</button>
</div>

                    </td>
                  </tr>
                );
              })}

              {current.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-4 text-center text-gray-500">
                    No sprints found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="flex justify-end mt-4 items-center gap-2">
          <button
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 border rounded disabled:opacity-30"
          >
            &lt;
          </button>

          <span className="px-3 py-1 border rounded">{currentPage}</span>

          <button
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="px-3 py-1 border rounded disabled:opacity-30"
          >
            &gt;
          </button>
        </div>
      </div>

      {/* MODAL ADD SPRINT */}
      <Dialog open={open} onClose={setOpen}>
        <DialogBackdrop className="fixed inset-0 bg-black/30" />

        <DialogPanel className="fixed top-1/2 left-1/2 w-[400px] -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-[#0c1427] p-6 rounded shadow-xl">
          <h3 className="text-lg font-semibold mb-3">Add Sprint</h3>

          <div className="space-y-3">
            <input
              name="name"
              placeholder="Sprint name"
              value={form.name}
              onChange={handleForm}
              className="w-full p-2 border rounded"
            />
            <input
              name="goal"
              placeholder="Goal"
              value={form.goal}
              onChange={handleForm}
              className="w-full p-2 border rounded"
            />
            <textarea
              name="description"
              placeholder="Description"
              value={form.description}
              onChange={handleForm}
              className="w-full p-2 border rounded"
            />
            <label>Start Date</label>
            <input
              type="date"
              name="startDate"
              value={form.startDate}
              onChange={handleForm}
              className="w-full p-2 border rounded"
            />
            <label>End Date</label>
            <input
              type="date"
              name="endDate"
              value={form.endDate}
              onChange={handleForm}
              className="w-full p-2 border rounded"
            />
            <label>Status</label>
            <select
              name="status"
              value={form.status}
              onChange={handleForm}
              className="w-full p-2 border rounded"
            >
              <option value="PLANNED">Planned</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="DONE">Done</option>
            </select>
            <input
              type="number"
              name="storyPoints"
              placeholder="Story Points"
              value={form.storyPoints}
              onChange={handleForm}
              className="w-full p-2 border rounded"
            />
            <input
              type="number"
              name="progress"
              placeholder="Progress (%)"
              value={form.progress}
              onChange={handleForm}
              className="w-full p-2 border rounded"
            />
          </div>

          <div className="flex justify-end mt-5 gap-2">
            <button
              onClick={() => setOpen(false)}
              className="px-3 py-1 border rounded"
            >
              Cancel
            </button>
            <button
              onClick={submitSprint}
              className="px-4 py-1 bg-primary-500 text-white rounded"
            >
              Save
            </button>
          </div>
        </DialogPanel>
      </Dialog>
    </>
  );
};

export default SprintList;
