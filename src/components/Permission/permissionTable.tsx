"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import axios from "axios";
import Swal from "sweetalert2";

interface Roles {
  id: string;
  name?: string;
  description: string;
}

const PermissionTable: React.FC = () => {
  const [members, setMembers] = useState<Roles[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 10;

  const [permissions, setPermissions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [denied, setDenied] = useState(false);

  // ============================
  // FETCH PERMISSIONS + DATA
  // ============================
  useEffect(() => {
    const load = async () => {
      try {
        const aksesRes = await axios.get("/api/akses");
        const userPermissions =
          aksesRes?.data?.paketData?.data?.permissions ?? [];

        setPermissions(userPermissions);

        if (!userPermissions.includes("GET_PERMISSION")) {
          setDenied(true);
          return;
        }

        const res = await axios.get("/api/permission");
        const data = Array.isArray(res.data) ? res.data : res.data.data || [];
        setMembers(data);
      } catch (err) {
        console.error("Error loading:", err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  // ============================
  // SEARCH FILTER
  // ============================
  const searchedMembers = members.filter((m) =>
    `${m.name || ""} ${m.description || ""}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  // ============================
  // PAGINATION
  // ============================
  const totalPages = Math.ceil(searchedMembers.length / productsPerPage);
  const paginatedMembers = searchedMembers.slice(
    (currentPage - 1) * productsPerPage,
    currentPage * productsPerPage
  );

  // ============================
  // DELETE API
  // ============================
const handleDeleteProduct = async (id: string) => {
  const result = await Swal.fire({
    title: "Apakah Anda yakin?",
    text: "Permission ini akan dihapus secara permanen!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Ya, hapus!",
    cancelButtonText: "Tidak",
  });

  if (result.isConfirmed) {
    try {
      await axios.delete(`/api/permission/${id}`);
      setMembers((prev) => prev.filter((m) => m.id !== id));
      Swal.fire("Terhapus!", "Permission berhasil dihapus.", "success");
    } catch (err) {
      console.error("Gagal menghapus permission:", err);
      Swal.fire("Gagal", "Permission gagal dihapus.", "error");
    }
  }
};

  // ============================
  // LOADING VIEW
  // ============================
  if (loading) return <p className="text-center text-gray-500">Loading...</p>;

  return (
    <div className="relative trezo-card bg-white dark:bg-[#0c1427] mb-[25px] p-[20px] md:p-[25px] rounded-md">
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

      {/* SEARCH + ADD */}
      <div className="trezo-tabs products-tabs">
        <div className="trezo-card-header mb-[20px] md:mb-[25px] sm:flex items-center justify-between">
          <div className="trezo-card-title">
            <form className="relative sm:w-[265px]">
              <label className="leading-none absolute left-[13px] text-black dark:text-white mt-px top-1/2 -translate-y-1/2">
                <i className="material-symbols-outlined !text-[20px]">search</i>
              </label>
              <input
                type="text"
                placeholder="Search permission..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-gray-50 border border-gray-50 h-[36px] text-xs rounded-md w-full block text-black pl-[38px] pr-[13px] placeholder:text-gray-500 outline-0 dark:bg-[#15203c] dark:text-white dark:border-[#15203c]"
              />
            </form>
          </div>
          <div className="trezo-card-subtitle mt-[15px] sm:mt-0">
            <Link
              href="/permission/add-permission/"
              className="inline-block transition-all rounded-md font-medium px-[13px] py-[6px] text-primary-500 border border-primary-500 hover:bg-primary-500 hover:text-white"
            >
              <span className="inline-block relative pl-[22px]">
                <i className="material-symbols-outlined !text-[22px] absolute left-0 top-1/2 -translate-y-1/2">
                  add
                </i>
                Add New Permission
              </span>
            </Link>
          </div>
        </div>

        {/* TABLE */}
        <div className="table-responsive overflow-x-auto">
          <table className="w-full">
            <thead className="text-black dark:text-white">
              <tr>
                {["ID", "Name", "Description", "Action"].map((header, i) => (
                  <th
                    key={i}
                    className="font-medium text-left px-[20px] py-[11px] bg-gray-50 dark:bg-[#15203c]"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-black dark:text-white">
              {paginatedMembers.map((member) => (
                <tr key={member.id}>
                  <td className="px-[20px] py-[15px] border-b">{member.id}</td>
                  <td className="px-[20px] py-[15px] border-b">{member.name || "-"}</td>
                  <td className="px-[20px] py-[15px] border-b">{member.description || "-"}</td>
                  <td className="px-[20px] py-[15px] border-b">
                    <div className="flex items-center gap-[9px]">
                      <Link
                        href={`/permission/${member.id}`}
                        className="text-primary-500"
                        title="View"
                      >
                        <i className="material-symbols-outlined">visibility</i>
                      </Link>

                      <Link
                        href={`/permission/${member.id}/permission`}
                        className="text-gray-500 dark:text-gray-400"
                        title="Edit"
                      >
                        <i className="material-symbols-outlined">edit</i>
                      </Link>

                      <button
                        type="button"
                        className="text-danger-500"
                        onClick={() => handleDeleteProduct(member.id)}
                        title="Delete"
                      >
                        <i className="material-symbols-outlined">delete</i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {paginatedMembers.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center py-6 text-gray-500">
                    No permissions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="px-[20px] py-[12px] border-t flex items-center justify-between">
          <p className="text-sm">
            Showing {paginatedMembers.length} of {searchedMembers.length} results
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="w-[31px] h-[31px] border rounded-md disabled:opacity-50"
            >
              &lt;
            </button>
            <span className="px-3">{currentPage}</span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="w-[31px] h-[31px] border rounded-md disabled:opacity-50"
            >
              &gt;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PermissionTable;
