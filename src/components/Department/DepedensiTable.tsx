"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import axios from "axios";
import Swal from "sweetalert2";

interface Depedensi {
  id: string;
  name?: string;
  description: string;
}

const DepartmentTable: React.FC = () => {
  const [members, setMembers] = useState<Depedensi[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 10;

  const [permissions, setPermissions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [denied, setDenied] = useState(false);

  // =====================================================
  // LOAD PERMISSIONS + DATA DEPEDENSI
  // =====================================================
  useEffect(() => {
    const loadPageData = async () => {
      try {
        const aksesRes = await axios.get("/api/akses");
        const userPermissions = aksesRes?.data?.paketData?.data?.permissions ?? [];
        setPermissions(userPermissions);

        if (!userPermissions.includes("GET_DEPEDENSI")) {
          setDenied(true);
          setLoading(false);
          return;
        }

        const depRes = await axios.get("/api/department");
        const data =
          Array.isArray(depRes.data)
            ? depRes.data
            : depRes.data.data || depRes.data.members || depRes.data || [];

        setMembers(Array.isArray(data) ? data : []);
        setLoading(false);
      } catch (err) {
        console.error("Gagal mengambil data:", err);
        setLoading(false);
      }
    };

    loadPageData();
  }, []);

  // =====================================================
  // SEARCH HANDLER
  // =====================================================
  const searchedMembers = members.filter((m) =>
    `${m.name || ""} ${m.description || ""}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  // =====================================================
  // PAGINATION
  // =====================================================
  const totalPages = Math.ceil(searchedMembers.length / productsPerPage);
  const paginatedMembers = searchedMembers.slice(
    (currentPage - 1) * productsPerPage,
    currentPage * productsPerPage
  );

  // =====================================================
  // DELETE HANDLER DENGAN SWEETALERT2
  // =====================================================
  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    });

    if (result.isConfirmed) {
      try {
        // DELETE API request
        await axios.delete(`/api/department/${id}`);

        // UPDATE STATE
        setMembers((prev) => prev.filter((m) => m.id !== id));

        Swal.fire("Deleted!", "Depedensi has been deleted.", "success");
      } catch (err) {
        console.error("Failed to delete depedensi:", err);
        Swal.fire("Error!", "Failed to delete depedensi.", "error");
      }
    }
  };

  if (loading) {
    return <p className="text-center text-gray-500">Loading...</p>;
  }

  return (
    <div className="relative trezo-card bg-white dark:bg-[#0c1427] mb-[25px] p-[20px] md:p-[25px] rounded-md">
      {/* Overlay akses ditolak */}
      {denied && (
        <div className="absolute inset-0 z-20 flex items-center justify-center">
          <div className="absolute inset-0 backdrop-blur-sm"></div>
          <div className="relative p-10 rounded-md text-center max-w-md mx-auto bg-white dark:bg-[#0c1427] shadow-lg">
            <div className="w-20 h-20 flex items-center justify-center mb-4 mx-auto">
              <i className="material-symbols-outlined text-5xl text-gray-700 dark:text-gray-300">lock</i>
            </div>
            <h3 className="text-xl font-semibold mb-2 text-gray-800 dark:text-gray-100">Akses Ditolak</h3>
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

      {/* CONTENT */}
      <div className="trezo-tabs products-tabs">
        {/* Header + Search */}
        <div className="trezo-card-header mb-[20px] md:mb-[25px] sm:flex items-center justify-between">
          <div className="trezo-card-title">
            <form className="relative sm:w-[265px]">
              <label className="leading-none absolute left-[13px] text-black dark:text-white mt-px top-1/2 -translate-y-1/2">
                <i className="material-symbols-outlined !text-[20px]">search</i>
              </label>
              <input
                type="text"
                placeholder="Search Depedensi..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-gray-50 border border-gray-50 h-[36px] text-xs rounded-md w-full block text-black pl-[38px] pr-[13px] placeholder:text-gray-500 outline-0 dark:bg-[#15203c] dark:text-white dark:border-[#15203c]"
              />
            </form>
          </div>

          <div className="trezo-card-subtitle mt-[15px] sm:mt-0">
            <Link
              href="/department/add-department/"
              className="inline-block transition-all rounded-md font-medium px-[13px] py-[6px] text-primary-500 border border-primary-500 hover:bg-primary-500 hover:text-white"
            >
              <span className="inline-block relative pl-[22px]">
                <i className="material-symbols-outlined !text-[22px] absolute left-0 top-1/2 -translate-y-1/2">add</i>
                Add New Depedensi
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
                  <th key={i} className="font-medium text-left px-[20px] py-[11px] bg-gray-50 dark:bg-[#15203c]">{header}</th>
                ))}
              </tr>
            </thead>

            <tbody className="text-black dark:text-white">
              {paginatedMembers.map((member) => (
                <tr key={member.id}>
                  <td className="px-[20px] py-[15px] border-b border-gray-100 dark:border-[#172036]">{member.id}</td>
                  <td className="px-[20px] py-[15px] border-b border-gray-100 dark:border-[#172036]">{member.name || "-"}</td>
                  <td className="px-[20px] py-[15px] border-b border-gray-100 dark:border-[#172036]">{member.description || "-"}</td>
                  <td className="px-[20px] py-[15px] border-b border-gray-100 dark:border-[#172036]">
                    <div className="flex items-center gap-[9px]">
                      {/* VIEW */}
                      <Link href={`/member/${member.id}`} className="text-primary-500">
                        <i className="material-symbols-outlined">visibility</i>
                      </Link>

                      {/* EDIT */}
                      <Link href={`/department/${member.id}/edit-department/`} className="text-gray-500 dark:text-gray-400">
                        <i className="material-symbols-outlined">edit</i>
                      </Link>

                      {/* DELETE */}
                      <button
                        type="button"
                        className="text-danger-500"
                        onClick={() => handleDelete(member.id)}
                      >
                        <i className="material-symbols-outlined">delete</i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {paginatedMembers.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-6 text-gray-500 dark:text-gray-400">
                    No depedensi found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="px-[20px] py-[12px] border-t border-gray-100 dark:border-[#172036] flex items-center justify-between">
          <p className="text-sm">
            Showing {paginatedMembers.length} of {searchedMembers.length} results
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="w-[31px] h-[31px] border rounded-md hover:bg-primary-500 hover:text-white disabled:opacity-50"
            >
              &lt;
            </button>

            <span className="px-3">{currentPage}</span>

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="w-[31px] h-[31px] border rounded-md hover:bg-primary-500 hover:text-white disabled:opacity-50"
            >
              &gt;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DepartmentTable;
