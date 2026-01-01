import NewEmployees from "@/components/Dashboard/NewEmployees";
import ResignedEmployees from "@/components/Dashboard/ResignedEmployees";
import TotalEmployees from "@/components/Dashboard/TotalEmployees";
import Welcome from "@/components/Dashboard/Welcome";
import KpiRealtime from "@/components/Kpi/KpiRealtime";

export default function Page() {
  return (
    <>
      <Welcome />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-[25px] mb-[25px]">
        <TotalEmployees />

        <ResignedEmployees />

        <NewEmployees />
      </div>

      <div className="grid grid-cols-1  gap-[25px] mb-[25px]">
        <KpiRealtime />
      </div>

      

 
    </>
  );
}
