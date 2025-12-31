import EditUserForm from "@/components/Member/EditUserForm";
import Link from "next/link";

interface PageProps {
  params: { id: string };
}

export default async function Page({ params }: PageProps) {
    const { id: userId } = await params;  

  return (
    <>
      <div className="mb-[25px] md:flex items-center justify-between">
        <h5 className="!mb-0">Edit User</h5>

        <ol className="breadcrumb mt-[12px] md:mt-0">
          <li className="breadcrumb-item">
            <Link href="/dashboard/ecommerce/" className="hover:text-primary-500">
              Dashboard
            </Link>
          </li>

          <li className="breadcrumb-item">Users</li>

          <li className="breadcrumb-item">Edit User</li>
        </ol>
      </div>

      {/* 🚀 Kirim userId ke komponen */}
      <EditUserForm userId={userId} />
    </>
  );
}
