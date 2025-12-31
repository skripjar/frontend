"use client";

import { useState, useEffect } from "react";
import axios from "axios";

interface ProfileData {
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
}

const AccountSettingsForm: React.FC = () => {
  const [formData, setFormData] = useState<ProfileData>({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      setLoadingData(true);
      const response = await axios.get("/api/me", { withCredentials: true });

      const datauser = response.data?.data?.data;

      setFormData({
        firstName: datauser?.firstName || "",
        lastName: datauser?.lastName || "",
        email: datauser?.email || "",
        password: "",
      });
    } catch (error) {
      console.error("Error fetching profile:", error);
      setMessage({ type: "error", text: "Gagal memuat data profile" });
    } finally {
      setLoadingData(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);
  setMessage(null);

  try {
    const updateData: any = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
    };
    if (formData.password?.trim()) updateData.password = formData.password;

    const response = await axios.put("/api/me", updateData, { withCredentials: true });
    const result = response.data.data;
    console.log("Update profile response:", result);

    const updatedUser = result.data?.data;
    setFormData({
      firstName: updatedUser?.firstName || "",
      lastName: updatedUser?.lastName || "",
      email: updatedUser?.email || "",
      password: "",
    });

    setMessage({ type: "success", text: "Profile berhasil diupdate!" });

    // Reload halaman setelah 1 detik (untuk memberi waktu user melihat pesan sukses)
    setTimeout(() => {
      window.location.reload();
    }, 1000);

  } catch (error: any) {
    console.error("Error updating profile:", error);
    setMessage({
      type: "error",
      text: error.message || "Gagal update profile",
    });
  } finally {
    setLoading(false);
  }
};


  const handleCancel = () => {
    fetchProfileData();
    setMessage(null);
  };

  if (loadingData) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <h5 className="!text-lg !mb-[6px]">Profile</h5>
      <p className="mb-[20px] md:mb-[25px]">Update profile kamu disini.</p>

      {message && (
        <div
          className={`mb-5 p-4 rounded-md ${
            message.type === "success"
              ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800"
              : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="sm:grid sm:grid-cols-2 sm:gap-[25px]">
        {/* First Name */}
        <div className="mb-[20px] sm:mb-0">
          <label className="mb-[10px] text-black dark:text-white font-medium block">
            First Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="firstName"
            value={formData.firstName}
            onChange={handleInputChange}
            required
            placeholder="Enter first name"
            className="h-[55px] rounded-md text-black dark:text-white border border-gray-200 dark:border-[#172036] bg-white dark:bg-[#0c1427] px-[17px] block w-full outline-0 transition-all placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:border-primary-500"
          />
        </div>

        {/* Last Name */}
        <div className="mb-[20px] sm:mb-0">
          <label className="mb-[10px] text-black dark:text-white font-medium block">
            Last Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="lastName"
            value={formData.lastName}
            onChange={handleInputChange}
            required
            placeholder="Enter last name"
            className="h-[55px] rounded-md text-black dark:text-white border border-gray-200 dark:border-[#172036] bg-white dark:bg-[#0c1427] px-[17px] block w-full outline-0 transition-all placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:border-primary-500"
          />
        </div>

        {/* Email */}
        <div className="mb-[20px] sm:mb-0">
          <label className="mb-[10px] text-black dark:text-white font-medium block">
            Email Address <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            required
            placeholder="Enter email address"
            className="h-[55px] rounded-md text-black dark:text-white border border-gray-200 dark:border-[#172036] bg-white dark:bg-[#0c1427] px-[17px] block w-full outline-0 transition-all placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:border-primary-500"
          />
        </div>

        {/* Password */}
        <div className="mb-[20px] sm:mb-0">
          <label className="mb-[10px] text-black dark:text-white font-medium block">
            Password{" "}
            <span className="text-gray-500 dark:text-gray-400 text-sm font-normal ml-2">
              (Leave blank to keep current password)
            </span>
          </label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleInputChange}
            placeholder="Enter new password"
            className="h-[55px] rounded-md text-black dark:text-white border border-gray-200 dark:border-[#172036] bg-white dark:bg-[#0c1427] px-[17px] block w-full outline-0 transition-all placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:border-primary-500"
          />
        </div>
      </div>

      <div className="mt-[20px] md:mt-[25px]">
        <button
          type="button"
          onClick={handleCancel}
          disabled={loading}
          className="font-medium inline-block transition-all rounded-md md:text-md ltr:mr-[15px] rtl:ml-[15px] py-[10px] md:py-[12px] px-[20px] md:px-[22px] bg-danger-500 text-white hover:bg-danger-400 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={loading}
          className="font-medium inline-block transition-all rounded-md md:text-md py-[10px] md:py-[12px] px-[20px] md:px-[22px] bg-primary-500 text-white hover:bg-primary-400 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="inline-block relative ltr:pl-[29px] rtl:pr-[29px]">
            <i className="material-symbols-outlined ltr:left-0 rtl:right-0 absolute top-1/2 -translate-y-1/2">
              {loading ? "hourglass_empty" : "check"}
            </i>
            {loading ? "Updating..." : "Update Profile"}
          </span>
        </button>
      </div>
    </form>
  );
};

export default AccountSettingsForm;
