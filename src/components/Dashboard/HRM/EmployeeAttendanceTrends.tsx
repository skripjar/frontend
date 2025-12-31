"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { ApexOptions } from "apexcharts";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

interface KpiItem {
  id: string;
  sprintId: string;
  userId: string;
  title: string;
  description: string;
  target: number;
  achieved: number;
  date: string;
}

const EmployeeAttendanceTrends: React.FC = () => {
  const [isChartLoaded, setChartLoaded] = useState(false);
  const [kpis, setKpis] = useState<KpiItem[]>([]);
  const [series, setSeries] = useState<{ name: string; data: number[] }[]>([]);
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    setChartLoaded(true);
    fetchKpi();
  }, []);

  // ================= FETCH KPI =====================
  const fetchKpi = async (): Promise<void> => {
    try {
      const res = await fetch("/api/kpi");
      const data: KpiItem[] = await res.json();

      setKpis(data);

      // ---------- Fix format tanggal ----------
      const normalized = data.map((k) => ({
        ...k,
        date: new Date(k.date).toISOString().split("T")[0], // YYYY-MM-DD
      }));

      // ---------- Unique tanggal ----------
      const dates = [...new Set(normalized.map((k) => k.date))];

      // ---------- Total Target per tanggal ----------
      const totalTarget = dates.map((d) =>
        normalized
          .filter((k) => k.date === d)
          .reduce((sum, k) => sum + k.target, 0)
      );

      // ---------- Total Achieved per tanggal ----------
      const totalAchieved = dates.map((d) =>
        normalized
          .filter((k) => k.date === d)
          .reduce((sum, k) => sum + k.achieved, 0)
      );

      console.log("DATES =>", dates);
      console.log("TARGET =>", totalTarget);
      console.log("ACHIEVED =>", totalAchieved);

      setCategories(dates);

      setSeries([
        { name: "Target", data: totalTarget },
        { name: "Achieved", data: totalAchieved },
      ]);
    } catch (error) {
      console.error("Error fetching KPI:", error);
    }
  };

  // ================= APEX OPTIONS =====================
  const options: ApexOptions = {
    chart: {
      zoom: { enabled: false },
      toolbar: { show: false },
    },
    colors: ["#605DFF", "#EE3E08"],
    dataLabels: { enabled: false },
    stroke: {
      curve: "straight",
      width: 2,
    },
    grid: {
      strokeDashArray: 7,
      borderColor: "#ECEEF2",
    },
    fill: {
      type: "gradient",
      gradient: {
        stops: [0, 90, 100],
        opacityFrom: 0.1,
        opacityTo: 0.5,
      },
    },
    xaxis: {
      categories: categories,
      labels: {
        style: { colors: "#8695AA", fontSize: "12px" },
      },
    },
    yaxis: {
      labels: { style: { colors: "#64748B", fontSize: "12px" } },
    },
    legend: {
      position: "bottom",
    },
  };

  // ================= RENDER =====================
  const canShowChart =
    isChartLoaded && categories.length > 0 && series.length > 0;

  return (
    <div className="trezo-card bg-white dark:bg-[#0c1427] p-[20px] md:p-[25px] rounded-md">
      <div className="trezo-card-header mb-[20px] md:mb-[25px] sm:flex items-center justify-between">
        <h5 className="!mb-0 !font-semibold">KPI Progress Trends</h5>
      </div>

      <div className="trezo-card-content">
        {!canShowChart ? (
          <div className="text-center py-10 text-gray-500">
            Loading chart or no KPI data...
          </div>
        ) : (
          <Chart
            options={options}
            series={series}
            type="area"
            height={424}
            width="100%"
          />
        )}
      </div>
    </div>
  );
};

export default EmployeeAttendanceTrends;
