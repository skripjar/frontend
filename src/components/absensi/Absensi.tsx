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
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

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

      // Show success modal
      const statusLabel = statusAbsensi === "hadir" ? "Masuk" : statusAbsensi === "pulang" ? "Pulang" : "Izin/Cuti";
      setSuccessMessage(`Absensi ${statusLabel} berhasil dicatat!`);
      setShowSuccessModal(true);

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
    <div className="relative w-full  mx-auto px-4 py-6">
      {/* SUCCESS MODAL */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setShowSuccessModal(false)}
          ></div>
          <div className="relative bg-white dark:bg-[#0f172a] p-8 md:p-10 rounded-2xl text-center max-w-md w-full mx-auto shadow-2xl ring-1 ring-black/5 dark:ring-white/5 animate-in zoom-in-95 duration-200">
            {/* Success Icon with animation */}
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-500/20">
              <div className="h-16 w-16 rounded-full bg-emerald-500 flex items-center justify-center animate-pulse">
                <Check size={40} className="text-white" />
              </div>
            </div>
            
            {/* Title */}
            <h3 className="text-2xl font-bold mb-2 text-slate-900 dark:text-white">
              Berhasil! 🎉
            </h3>
            
            {/* Message */}
            <p className="text-slate-600 dark:text-slate-300 mb-6 text-base">
              {successMessage}
            </p>
            
            {/* Timestamp */}
            <div className="bg-slate-100 dark:bg-[#1e293b] rounded-xl p-4 mb-6">
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">Waktu Tercatat</p>
              <p className="text-lg font-semibold text-slate-900 dark:text-white">
                {new Date().toLocaleString("id-ID", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                })}
              </p>
            </div>
            
            {/* Close Button */}
            <button
              onClick={() => setShowSuccessModal(false)}
              className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl shadow-lg shadow-emerald-500/25 hover:-translate-y-[1px] transition flex items-center justify-center gap-2"
            >
              <Check size={20} /> Selesai
            </button>
          </div>
        </div>
      )}

      {/* DENIED OVERLAY */}
      {denied && (
        <div className="absolute inset-0 z-20 flex items-center justify-center">
          <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-sm rounded-2xl"></div>
          <div className="relative bg-white dark:bg-[#111b2f] p-10 rounded-2xl text-center max-w-md mx-auto shadow-2xl">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-100">
              <i className="material-symbols-outlined text-3xl">lock</i>
            </div>
            <h3 className="text-xl font-semibold mb-2 text-slate-900 dark:text-white">Akses Ditolak</h3>
            <p className="text-slate-600 dark:text-slate-300 mb-5 text-sm">
              Paket Anda tidak memiliki izin untuk fitur ini.
              <br /> Silakan upgrade paket untuk membuka akses.
            </p>
            <button className="px-5 py-2 bg-primary-600 text-white rounded-lg font-semibold shadow-sm hover:bg-primary-500 transition">
              Upgrade Paket
            </button>
          </div>
        </div>
      )}

      {/* MAIN CARD */}
      <div className="bg-white dark:bg-[#0c1427] rounded-2xl shadow-2xl shadow-slate-900/10 ring-1 ring-black/5 dark:ring-white/5 border border-slate-200 dark:border-[#1f2a44] p-6 md:p-8">
        {/* HEADER */}
        <div className="mb-8 pb-6 border-b border-slate-200 dark:border-[#1f2a44] text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary-600 dark:text-primary-200 mb-1">Absensi</p>
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-2">
            Presensi Kehadiran
          </h2>
          <div className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mt-4">
            <ClockDisplay />
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* CAMERA SECTION */}
          <div className="flex-1">
            <div className="relative rounded-2xl overflow-hidden bg-slate-100 dark:bg-[#111b2f] aspect-square shadow-inner ring-1 ring-black/5 dark:ring-white/5 flex items-center justify-center">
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
              
              {/* Camera overlay indicator */}
              {!photoTaken && (
                <div className="absolute inset-0 pointer-events-none border-4 border-dashed border-primary-400/30 rounded-2xl m-4"></div>
              )}
            </div>

            <div className="flex gap-3 justify-center mt-5">
              {!photoTaken ? (
                <button
                  onClick={capturePhoto}
                  className="flex-1 py-4 bg-primary-600 hover:bg-primary-500 text-white font-semibold rounded-xl flex justify-center items-center gap-2 shadow-lg shadow-primary-500/25 hover:-translate-y-[1px] transition"
                >
                  <Camera size={20} /> Ambil Foto
                </button>
              ) : (
                <button
                  onClick={retakePhoto}
                  className="flex-1 py-4 bg-slate-600 hover:bg-slate-500 text-white font-semibold rounded-xl flex justify-center items-center gap-2 shadow-lg hover:-translate-y-[1px] transition"
                >
                  <RefreshCw size={20} /> Ambil Ulang
                </button>
              )}
            </div>
          </div>

          {/* FORM SECTION */}
          <div className="flex-1 flex flex-col gap-5">
            {/* STATUS BUTTONS */}
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => {
                  setStatusAbsensi("hadir");
                  setShowCatatanInput(false);
                }}
                className={`py-5 rounded-xl font-bold text-white text-lg shadow-lg transition hover:-translate-y-[1px] ${
                  statusAbsensi === "hadir" 
                    ? "bg-emerald-600 ring-4 ring-emerald-200 dark:ring-emerald-500/30" 
                    : "bg-emerald-400 hover:bg-emerald-500"
                }`}
              >
                <div className="flex flex-col items-center gap-1">
                  <i className="material-symbols-outlined text-2xl">login</i>
                  Masuk
                </div>
              </button>

              <button
                onClick={() => {
                  setStatusAbsensi("pulang");
                  setShowCatatanInput(false);
                }}
                className={`py-5 rounded-xl font-bold text-lg text-white shadow-lg transition hover:-translate-y-[1px] ${
                  statusAbsensi === "pulang" 
                    ? "bg-blue-600 ring-4 ring-blue-200 dark:ring-blue-500/30" 
                    : "bg-blue-400 hover:bg-blue-500"
                }`}
              >
                <div className="flex flex-col items-center gap-1">
                  <i className="material-symbols-outlined text-2xl">logout</i>
                  Pulang
                </div>
              </button>
            </div>

            {/* IZIN BUTTON */}
            <button
              onClick={() => {
                setStatusAbsensi("izin");
                setShowCatatanInput(true);
              }}
              className={`w-full py-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition shadow-lg hover:-translate-y-[1px] ${
                statusAbsensi === "izin"
                  ? "bg-amber-500 text-white ring-4 ring-amber-200 dark:ring-amber-500/30"
                  : "bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-200 hover:bg-amber-200 dark:hover:bg-amber-500/30"
              }`}
            >
              <Edit2 size={18} /> Izin / Sakit / Cuti
            </button>

            {/* CATATAN INPUT */}
            {showCatatanInput && (
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Keterangan <span className="text-rose-500">*</span>
                </label>
                <textarea
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  placeholder="Tulis keterangan izin, sakit, atau cuti..."
                  rows={4}
                  className="w-full border border-slate-200 dark:border-[#1f2a44] rounded-xl px-5 py-4 bg-slate-50 dark:bg-[#111b2f] text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-primary-500 focus:bg-white dark:focus:bg-[#0f172a] focus:ring-2 focus:ring-primary-100 dark:focus:ring-primary-500/20 outline-none transition resize-none"
                />
              </div>
            )}

            {/* LOKASI */}
            <div className="bg-slate-50 dark:bg-[#111b2f] p-5 rounded-xl border border-slate-200 dark:border-[#1f2a44]">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-rose-100 dark:bg-rose-500/15 flex items-center justify-center">
                    <MapPin size={20} className="text-rose-600 dark:text-rose-400" />
                  </div>
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Lokasi GPS</span>
                </div>
                <button
                  onClick={getLocation}
                  className="text-xs px-3 py-2 rounded-lg bg-slate-200 dark:bg-[#1f2a44] text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-[#2a3a5a] transition flex items-center gap-1"
                >
                  <RefreshCw size={14} /> Refresh
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-white dark:bg-[#0c1427] p-3 rounded-lg border border-slate-200 dark:border-[#1f2a44]">
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Latitude</p>
                  <p className="font-semibold text-slate-900 dark:text-white">{location?.lat ?? "-"}</p>
                </div>
                <div className="bg-white dark:bg-[#0c1427] p-3 rounded-lg border border-slate-200 dark:border-[#1f2a44]">
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Longitude</p>
                  <p className="font-semibold text-slate-900 dark:text-white">{location?.lng ?? "-"}</p>
                </div>
              </div>
            </div>

            {/* SUBMIT BUTTON */}
            <button
              onClick={submitAbsensi}
              className={`w-full py-5 rounded-xl text-white font-bold text-lg flex justify-center items-center gap-2 transition shadow-lg hover:-translate-y-[1px] ${
                statusAbsensi === "hadir"
                  ? "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/25"
                  : statusAbsensi === "pulang"
                  ? "bg-blue-600 hover:bg-blue-500 shadow-blue-500/25"
                  : "bg-amber-500 hover:bg-amber-400 shadow-amber-500/25"
              }`}
            >
              <Check size={24} /> Submit Absensi
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AbsensiUI;
