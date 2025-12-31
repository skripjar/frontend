"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import axios from "axios";
import Swal from "sweetalert2";

interface Member {
  id: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  isVerified?: boolean | string;
  role?: string;
  permissions?: string | string[];
  image?: string;
  companyId: string;
}

const MemberList: React.FC = () => {
  const [members, setMembers] = useState<Member[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 10;

  const [isLocked, setIsLocked] = useState(false);
  const [lockMessage, setLockMessage] = useState("");

  const [permLoading, setPermLoading] = useState(true);
  const [denied, setDenied] = useState(false);
  const [permissions, setPermissions] = useState<string[]>([]);

  const [deletingId, setDeletingId] = useState<string | null>(null);

  // ============================
  // PERMISSION CHECK
  // ============================
  useEffect(() => {
    const loadPermissions = async () => {
      try {
        const res = await axios.get("/api/akses");
        const userPermissions =
          res?.data?.paketData?.data?.permissions ?? [];

        setPermissions(userPermissions);

        if (!userPermissions.includes("GET_MEMBER")) {
          setDenied(true);
        }
      } catch (err) {
        console.error("Gagal mengambil permission:", err);
      } finally {
        setPermLoading(false);
      }
    };

    loadPermissions();
  }, []);

  // ============================
  // FETCH DATA MEMBERS
  // ============================
  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const res = await axios.get("/api/member", {
          withCredentials: true,
        });

        if (res.data.status === "error") {
          setIsLocked(true);
          setLockMessage(res.data.message || "Access denied");
          return;
        }

        const data = Array.isArray(res.data)
          ? res.data
          : res.data.data || res.data.members || [];

        setMembers(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Gagal mengambil data member:", err);
        setIsLocked(true);
        setLockMessage("Terjadi kesalahan server");
      }
    };

    fetchMembers();
  }, []);

  // ============================
  // SEARCH
  // ============================
  const searchedMembers = members.filter((m) =>
    (
      `${m.name || ""} ${m.firstName || ""} ${m.lastName || ""} ${m.email || ""}`
    )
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
  // DELETE MEMBER
  // ============================
  const handleDeleteMember = async (id: string) => {
    const result = await Swal.fire({
      title: "Apakah Anda yakin?",
      text: "Member akan dihapus permanen!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, hapus!",
      cancelButtonText: "Batal",
    });

    if (!result.isConfirmed) return;

    try {
      setDeletingId(id);
      const res = await axios.delete(`/api/member/${id}`, {
        withCredentials: true,
      });

      if (res.data.status === "error") {
        Swal.fire("Error!", res.data.message || "Gagal menghapus member", "error");
        return;
      }

      setMembers((prev) => prev.filter((m) => m.id !== id));
      Swal.fire("Terhapus!", "Member berhasil dihapus.", "success");
    } catch (err: any) {
      console.error(err);
      Swal.fire("Error!", err.response?.data?.message || err.message, "error");
    } finally {
      setDeletingId(null);
    }
  };

  // ============================
  // EDIT MEMBER CONFIRM (OPTIONAL)
  // ============================
  const handleEditMember = async (id: string) => {
    const result = await Swal.fire({
      title: "Edit Member",
      text: "Apakah Anda ingin mengedit member ini?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Ya, edit",
      cancelButtonText: "Batal",
    });

    if (result.isConfirmed) {
      window.location.href = `/members/${id}/edit-member`;
    }
  };

  // ============================
  // LOADING PERMISSION
  // ============================
  if (permLoading) {
    return <p className="text-center text-gray-500">Loading...</p>;
  }

  return (
    <div className="relative trezo-card bg-white dark:bg-[#0c1427] mb-[25px] p-[20px] md:p-[25px] rounded-md">
      {/* OVERLAY AKSES */}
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

      {/* HEADER */}
      <div className="trezo-tabs products-tabs">
        <div className="trezo-card-header mb-[20px] md:mb-[25px] sm:flex items-center justify-between">
          <div className="trezo-card-title">
            <form className="relative sm:w-[265px]">
              <label className="leading-none absolute left-[13px] text-black dark:text-white mt-px top-1/2 -translate-y-1/2">
                <i className="material-symbols-outlined !text-[20px]">search</i>
              </label>
              <input
                type="text"
                placeholder="Search member..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-gray-50 border border-gray-50 h-[36px] text-xs rounded-md w-full block text-black pl-[38px] pr-[13px] placeholder:text-gray-500 outline-0 dark:bg-[#15203c] dark:text-white dark:border-[#15203c]"
              />
            </form>
          </div>

          <div className="trezo-card-subtitle mt-[15px] sm:mt-0">
            <Link
              href="/members/add-member/"
              className={`inline-block transition-all rounded-md font-medium px-[13px] py-[6px] border hover:bg-primary-500 hover:text-white ${
                isLocked
                  ? "text-gray-400 border-gray-300 cursor-not-allowed pointer-events-none"
                  : "text-primary-500 border-primary-500"
              }`}
            >
              <span className="inline-block relative pl-[22px]">
                <i className="material-symbols-outlined !text-[22px] absolute left-0 top-1/2 -translate-y-1/2">
                  add
                </i>
                Add New Member
              </span>
            </Link>
          </div>
        </div>

        {/* TABLE */}
        <div className="table-responsive overflow-x-auto">
          <table className="w-full">
            <thead className="text-black dark:text-white">
              <tr>
                {["ID", "First Name", "Last Name", "Email", "Verified", "Role", "Permissions", "Action"].map((header, i) => (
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
                  <td className="px-[20px] py-[15px] border-b dark:border-[#172036]">{member.id}</td>
                  <td className="px-[20px] py-[15px] border-b dark:border-[#172036]">{member.firstName || "-"}</td>
                  <td className="px-[20px] py-[15px] border-b dark:border-[#172036]">{member.lastName || "-"}</td>
                  <td className="px-[20px] py-[15px] border-b dark:border-[#172036]">{member.email || "-"}</td>
                  <td className="px-[20px] py-[15px] border-b dark:border-[#172036]">
                    <span
                      className={`px-[8px] py-[3px] inline-block rounded-sm font-medium text-xs ${
                        member.isVerified === true || member.isVerified === "true"
                          ? "bg-green-100 text-green-600"
                          : "bg-red-100 text-red-600"
                      }`}
                    >
                      {member.isVerified === true || member.isVerified === "true" ? "Verified" : "Not Verified"}
                    </span>
                  </td>
                  <td className="px-[20px] py-[15px] border-b dark:border-[#172036]">{member.role || "-"}</td>
                  <td className="px-[20px] py-[15px] border-b dark:border-[#172036]">
                    {Array.isArray(member.permissions) ? member.permissions.join(", ") : member.permissions || "-"}
                  </td>
                  <td className="px-[20px] py-[15px] border-b dark:border-[#172036]">
                    <div className="flex items-center gap-[9px]">
                      <Link
                        href={`/member/${member.id}`}
                        className={`${isLocked ? "pointer-events-none text-gray-400" : "text-primary-500"}`}
                        title="View"
                      >
                        <i className="material-symbols-outlined">visibility</i>
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleEditMember(member.id)}
                        className={`text-primary-500 hover:underline`}
                        title="Edit"
                        disabled={isLocked}
                      >
                        <i className="material-symbols-outlined">edit</i>
                      </button>

                      <button
                        type="button"
                        className={`text-danger-500 ${isLocked || deletingId === member.id ? "cursor-not-allowed pointer-events-none opacity-50" : ""}`}
                        onClick={() => handleDeleteMember(member.id)}
                        title="Delete"
                      >
                        {deletingId === member.id ? (
                          <i className="material-symbols-outlined animate-spin">autorenew</i>
                        ) : (
                          <i className="material-symbols-outlined">delete</i>
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {paginatedMembers.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-6 text-gray-500 dark:text-gray-400">
                    {isLocked ? "Access denied" : "No members found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="px-[20px] py-[12px] border-t dark:border-[#172036] flex items-center justify-between">
          <p className="text-sm">
            Showing {paginatedMembers.length} of {searchedMembers.length} results
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1 || isLocked}
              className="w-[31px] h-[31px] border rounded-md hover:bg-primary-500 hover:text-white disabled:opacity-50"
            >
              &lt;
            </button>

            <span className="px-3">{currentPage}</span>

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages || isLocked}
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

export default MemberList;
