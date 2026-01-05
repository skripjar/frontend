"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";

interface ProfileMenuProps {
  userName?: string; // Nama user dari session/auth
}

const ProfileMenu: React.FC<ProfileMenuProps> = ({ userName = "Admin" }) => {
  const pathname = usePathname();
  const router = useRouter();

  const [active, setActive] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fungsi untuk generate inisial dari nama
  const getInitials = (name: string): string => {
    const names = name.trim().split(' ');

    if (names.length === 1) {
      return names[0].substring(0, 2).toUpperCase();
    }

    const firstInitial = names[0].charAt(0);
    const lastInitial = names[names.length - 1].charAt(0);
    return (firstInitial + lastInitial).toUpperCase();
  };

  // Fungsi untuk generate warna background berdasarkan nama
  const getAvatarColor = (name: string): string => {
    const colors = [
      'bg-blue-500',
      'bg-green-500',
      'bg-purple-500',
      'bg-pink-500',
      'bg-indigo-500',
      'bg-red-500',
      'bg-yellow-500',
      'bg-teal-500',
    ];

    const charCode = name.charCodeAt(0) + name.charCodeAt(name.length - 1);
    return colors[charCode % colors.length];
  };

  const handleDropdownToggle = () => {
    setActive((prevState) => !prevState);
  };

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (res.ok) {
        toast.success("Logout berhasil");
        router.push("/");
      } else {
        toast.error("Logout gagal");
      }
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setActive(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const initials = getInitials(userName);
  const avatarColor = getAvatarColor(userName);

  return (
    <div
      className=" z-30  relative profile-menu mx-[8px] md:mx-[10px] lg:mx-[12px] ltr:first:ml-0 ltr:last:mr-0 rtl:first:mr-0 rtl:last:ml-0"
      ref={dropdownRef}
    >
      <button
        type="button"
        onClick={handleDropdownToggle}
        className={`flex items-center -mx-[5px] relative ltr:pr-[14px] rtl:pl-[14px] text-black dark:text-white ${
          active ? "active" : ""
        }`}
      >
        {/* Avatar dengan Inisial */}
        <div
          className={`w-[48px] h-[48px] md:w-[56px] md:h-[56px] rounded-full ltr:md:mr-[2px] ltr:lg:mr-[8px] rtl:md:ml-[2px] rtl:lg:ml-[8px] border-[2.5px] border-primary-200 inline-flex items-center justify-center ${avatarColor} text-white font-semibold text-lg md:text-xl`}
        >
          {initials}
        </div>

        <span className="block font-semibold text-[0px] lg:text-base">
          {userName}
        </span>
        <i className="ri-arrow-down-s-line text-[15px] absolute ltr:-right-[3px] rtl:-left-[3px] top-1/2 -translate-y-1/2 mt-px"></i>
      </button>

      {active && (
        <div className="profile-menu-dropdown bg-white dark:bg-[0c1427] transition-all shadow-3xl dark:shadow-none py-[22px] absolute mt-[13px] md:mt-[14px] w-[195px] z-[1] top-full ltr:right-0 rtl:left-0 rounded-md">
          <div className="flex items-center border-b border-gray-100 dark:border-[#172036] pb-[12px] mx-[20px] mb-[10px]">
            {/* Avatar dengan Inisial di Dropdown */}
            <div
              className={`w-[40px] h-[40px] rounded-full ltr:mr-[9px] rtl:ml-[9px] border-2 border-primary-200 inline-flex items-center justify-center ${avatarColor} text-white font-medium text-base`}
            >
              {initials}
            </div>

            <div>
              <span className="block text-black dark:text-white font-medium">
                {userName}
              </span>
 
            </div>
          </div>
 
          <ul>
          
            <li>
              <button
                onClick={handleLogout}
                className="block relative py-[7px] ltr:pl-[50px] ltr:pr-[20px] rtl:pr-[50px] rtl:pl-[20px] text-black dark:text-white transition-all hover:text-primary-500 w-full text-left"
              >
                <i className="material-symbols-outlined top-1/2 -translate-y-1/2 !text-[22px] absolute ltr:left-[20px] rtl:right-[20px]">
                  logout
                </i>
                Logout
              </button>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default ProfileMenu;
