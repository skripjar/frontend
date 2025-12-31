"use client";

import dynamic from "next/dynamic";
import React, { useState, useEffect, useRef } from "react";
import { Camera, MapPin, Check, RefreshCw, Edit2 } from "lucide-react";
import axios from "axios";

const ClockDisplay = dynamic(() => import("./ClockDisplay"), { ssr: false });

const AbsensiUI: React.FC = () => {
  const [statusAbsensi, setStatusAbsensi] = useState<"hadir" | "pulang" | "izin">("hadir");
  const [photoTaken, setPhotoTaken] = useState(false);
  const [photoDataUrl, setPhotoDataUrl] = useState<string>("");
  const [location, setLocation] = useState<{ lat: string; lng: string } | null>(null);
  const [catatan, setCatatan] = useState<string>("");
  const [showCatatanInput, setShowCatatanInput] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [permissions, setPermissions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [denied, setDenied] = useState(false);

  // =============================
  // LOAD USER PERMISSIONS
  // =============================
  useEffect(() => {
    const loadAccess = async () => {
      try {
        const res = await axios.get("/api/akses");
        const perms = res?.data?.paketData?.data?.permissions ?? [];
        setPermissions(perms);

        if (!perms.includes("POST_ABSENSI")) setDenied(true);
      } catch (err) {
        console.error(err);
        setDenied(true);
      } finally {
        setLoading(false);
      }
    };
    loadAccess();
  }, []);

  // =============================
  // CAMERA
  // =============================
  const activateCamera = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert("Browser Anda tidak mendukung kamera");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err: any) {
      console.error("Camera error:", err);
      alert("Tidak dapat mengakses kamera. Pastikan izin kamera diizinkan.");
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    ctx?.drawImage(video, 0, 0);
    setPhotoDataUrl(canvas.toDataURL("image/jpeg"));
    setPhotoTaken(true);
  };

  const retakePhoto = () => {
    setPhotoTaken(false);
    setPhotoDataUrl("");
    activateCamera();
  };

  // =============================
  // GPS / LOCATION
  // =============================
  const getLocation = () => {
    if (!navigator.geolocation) return alert("Browser tidak mendukung GPS");

    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setLocation({
          lat: pos.coords.latitude.toFixed(6),
          lng: pos.coords.longitude.toFixed(6),
        }),
      (err) => {
        console.error("GPS Error:", err);
        alert("Gagal mendapatkan lokasi / izin ditolak.");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // =============================
  // AKTIFKAN KAMERA & GPS SETELAH PERMISSION
  // =============================
  useEffect(() => {
    if (!loading && !denied) {
      setTimeout(() => {
        activateCamera();
      }, 100);
      getLocation();

      if (/iphone|ipad|ipod/i.test(navigator.userAgent)) {
        console.log("iOS detected. Pastikan Precise Location aktif.");
      }
    }
  }, [loading, denied]);

  // =============================
  // SUBMIT ABSENSI
  // =============================
  const submitAbsensi = async () => {
    // VALIDASI BERDASARKAN STATUS
    if (statusAbsensi === "hadir" || statusAbsensi === "pulang") {
      if (!photoTaken) return alert("Ambil foto dulu!");
      if (!location) return alert("Lokasi belum terdeteksi!");
    }

    if (statusAbsensi === "izin") {
      if (!catatan.trim()) return alert("Tulis catatan untuk izin!");
      // foto & lokasi opsional
    }

    try {
      const payload = {
        status: statusAbsensi,
        foto: photoDataUrl || null,
        latitude: location?.lat ?? null,
        longitude: location?.lng ?? null,
        catatan: statusAbsensi === "izin" ? catatan : null,
        waktu: new Date().toISOString(),
      };

      let res;
      if (statusAbsensi === "hadir") {
        res = await axios.post("/api/absensi", payload);
      } else if (statusAbsensi === "pulang") {
        res = await axios.put("/api/absensi", payload);
      } else if (statusAbsensi === "izin") {
        res = await axios.post("/api/absensi", payload);
      }

      alert(`Absensi ${statusAbsensi} berhasil`);

      // RESET STATE
      setPhotoTaken(false);
      setPhotoDataUrl("");
      setStatusAbsensi("hadir");
      setCatatan("");
      setShowCatatanInput(false);

      activateCamera();
      getLocation();
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || "Gagal submit absensi");
    }
  };

  // =============================
  // RENDER UI
  // =============================
  return (
    <div className="relative max-w-5xl mx-auto p-4">
      {denied && (
        <div className="absolute inset-0 z-20 flex items-center justify-center">
          <div className="absolute inset-0 backdrop-blur-sm"></div>
          <div className="relative p-10 rounded-md text-center max-w-md mx-auto bg-white dark:bg-gray-800 shadow-lg">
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

      <div className="mb-6 text-center text-3xl font-bold text-gray-800 dark:text-white">
        <ClockDisplay />
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* CAMERA */}
        <div className="flex-1">
          <div className="relative rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800 aspect-square shadow-lg flex items-center justify-center">
            {!photoTaken ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
            ) : (
              <img src={photoDataUrl} alt="Captured" className="w-full h-full object-cover" />
            )}
            <canvas ref={canvasRef} className="hidden" />
          </div>

          <div className="flex gap-3 justify-center lg:justify-start mt-4">
            {!photoTaken ? (
              <button
                onClick={capturePhoto}
                className="flex-1 py-3 bg-purple-600 text-white font-semibold rounded-xl flex justify-center items-center gap-2 hover:bg-purple-700 transition"
              >
                <Camera size={20} /> Ambil Foto
              </button>
            ) : (
              <button
                onClick={retakePhoto}
                className="flex-1 py-3 bg-gray-600 text-white font-semibold rounded-xl flex justify-center items-center gap-2 hover:bg-gray-700 transition"
              >
                <RefreshCw size={20} /> Ambil Ulang
              </button>
            )}
          </div>
        </div>

        {/* FORM */}
        <div className="flex-1 flex flex-col gap-4">
          <div className="flex gap-4 justify-center lg:justify-start">
            <button
              onClick={() => {
                setStatusAbsensi("hadir");
                setShowCatatanInput(false);
              }}
              className={`flex-1 py-4 rounded-xl font-bold text-white text-lg shadow-md transition ${
                statusAbsensi === "hadir" ? "bg-green-600" : "bg-green-400 hover:bg-green-500"
              }`}
            >
              Masuk
            </button>

            <button
              onClick={() => {
                setStatusAbsensi("pulang");
                setShowCatatanInput(false);
              }}
              className={`flex-1 py-4 rounded-xl font-bold text-lg text-white shadow-md transition ${
                statusAbsensi === "pulang" ? "bg-blue-600" : "bg-blue-400 hover:bg-blue-500"
              }`}
            >
              Pulang
            </button>
          </div>

          <div className="flex gap-3 justify-center lg:justify-start">
            <button
              onClick={() => {
                setStatusAbsensi("izin");
                setShowCatatanInput(true);
              }}
              className={`px-5 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 transition shadow-md ${
                statusAbsensi === "izin"
                  ? "bg-yellow-500 text-white"
                  : "bg-yellow-200 text-yellow-800 hover:bg-yellow-300"
              }`}
            >
              <Edit2 size={18} /> Izin / Sakit / Cuti
            </button>
          </div>

          {showCatatanInput && (
            <textarea
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Tulis keterangan..."
              className="mt-2 w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-yellow-400 dark:bg-gray-700 dark:text-white resize-none"
            />
          )}

          {/* Lokasi */}
          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl text-center shadow-inner space-y-2">
            <MapPin size={24} className="mx-auto text-red-500" />
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Latitude: {location?.lat ?? "-"}
            </p>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Longitude: {location?.lng ?? "-"}
            </p>

            <button
              onClick={getLocation}
              className="mt-2 text-xs px-3 py-2 rounded-lg bg-gray-200 dark:bg-gray-700"
            >
              Refresh Lokasi
            </button>
          </div>

          <button
            onClick={submitAbsensi}
            className={`w-full py-4 rounded-xl text-white font-bold text-lg flex justify-center items-center gap-2 transition shadow-md ${
              statusAbsensi === "hadir"
                ? "bg-green-600 hover:bg-green-700"
                : statusAbsensi === "pulang"
                ? "bg-blue-600 hover:bg-blue-700"
                : "bg-yellow-500 hover:bg-yellow-600"
            }`}
          >
            <Check size={24} /> Submit Absensi
          </button>
        </div>
      </div>
    </div>
  );
};

export default AbsensiUI;
