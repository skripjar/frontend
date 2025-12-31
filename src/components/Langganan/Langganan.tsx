"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { ChevronDown, ChevronUp, Check } from "lucide-react";

interface Package {
  id: string;
  name: string;
  price: number;
  permissions: string[];
}

const Langganan = () => {
  const router = useRouter();
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const fetchPackages = async () => {
  try {
    const res = await axios.get('/api/paket');
    // Karena API kita langsung mengembalikan array
    if (Array.isArray(res.data)) {
      setPackages(res.data);
    } else {
      console.warn("Unexpected response format:", res.data);
    }
  } catch (error) {
    console.error("Error fetch packages:", error);
  } finally {
    setLoading(false);
  }
};

    fetchPackages();
  }, []);

  const handleSelectPackage = (pkgId: string) => {
    router.push(`/langganan/${pkgId}`);
  };

  const toggleExpand = (pkgId: string) => {
    setExpandedCards(prev => ({
      ...prev,
      [pkgId]: !prev[pkgId]
    }));
  };

  const getDisplayedPermissions = (permissions: string[], isExpanded: boolean) => {
    const maxInitial = 3;
    return isExpanded ? permissions : permissions.slice(0, maxInitial);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">Loading packages...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-5">
      {packages.map((p) => {
        const isExpanded = expandedCards[p.id] || false;
        const displayedPermissions = getDisplayedPermissions(p.permissions, isExpanded);
        const hasMore = p.permissions.length > 3;

        return (
          <div
            key={p.id}
            className="p-6 rounded-2xl border backdrop-blur-sm bg-white/90 dark:bg-[#0c1427]/80 shadow-md hover:shadow-xl transition-all duration-300 border-gray-200 dark:border-[#1d2539] flex flex-col"
          >
            <h3 className="text-xl font-bold mb-2 text-black dark:text-white text-center">
              {p.name}
            </h3>
            <p className="text-4xl font-extrabold text-primary-500 text-center mb-4">
              Rp. {p.price.toLocaleString("id-ID")}
            </p>
            <p className="text-center mb-5 text-gray-600 dark:text-gray-300">
              Paket ini memiliki {p.permissions.length} fitur
            </p>

            <div className="mb-4 flex-grow">
              <ul className="space-y-2">
                {displayedPermissions.map((f, i) => (
                  <li 
                    key={i} 
                    className="flex items-start gap-2 text-gray-700 dark:text-gray-300 animate-fadeIn"
                  >
                    <Check className="w-5 h-5 text-primary-500 flex-shrink-0 mt-0.5" />
                    <span className="text-sm">{f.replace(/_/g, " ")}</span>
                  </li>
                ))}
              </ul>

              {hasMore && (
                <button
                  onClick={() => toggleExpand(p.id)}
                  className="mt-3 flex items-center gap-1 text-primary-500 hover:text-primary-600 text-sm font-medium transition-colors mx-auto"
                >
                  {isExpanded ? (
                    <>
                      Show Less
                      <ChevronUp className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      Read More ({p.permissions.length - 3} more)
                      <ChevronDown className="w-4 h-4" />
                    </>
                  )}
                </button>
              )}
            </div>

            <button
              onClick={() => handleSelectPackage(p.id)}
              className="w-full text-center py-3 rounded-lg font-semibold bg-primary-500 text-white hover:bg-primary-600 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              Pilih Paket
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default Langganan;