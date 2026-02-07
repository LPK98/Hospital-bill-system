import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { patientMeApi } from "../../api/meApi";
import { Receipt } from "lucide-react";
import toast from "react-hot-toast";

export default function PatientBills() {
  const [bills, setBills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    patientMeApi
      .getBills()
      .then((res) => setBills(res.data.data || []))
      .catch(() => toast.error("Failed to load bills"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  const statusColor = (s: string) =>
    s === "paid"
      ? "bg-green-100 text-green-700"
      : s === "issued"
        ? "bg-blue-100 text-blue-700"
        : s === "cancelled"
          ? "bg-red-100 text-red-700"
          : "bg-amber-100 text-amber-700";

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Receipt className="h-6 w-6 text-blue-600" />
        <h1 className="text-2xl font-bold text-gray-900">My Bills</h1>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-5 py-3 text-left font-medium text-gray-500">
                  Bill #
                </th>
                <th className="px-5 py-3 text-left font-medium text-gray-500">
                  Doctor
                </th>
                <th className="px-5 py-3 text-left font-medium text-gray-500">
                  Date
                </th>
                <th className="px-5 py-3 text-left font-medium text-gray-500">
                  Amount
                </th>
                <th className="px-5 py-3 text-left font-medium text-gray-500">
                  Paid
                </th>
                <th className="px-5 py-3 text-left font-medium text-gray-500">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {bills.length ? (
                bills.map((b: any) => (
                  <tr key={b.id} className="hover:bg-gray-50">
                    <td className="px-5 py-3 font-medium">
                      <Link
                        to={`/patient/bills/${b.id}`}
                        className="text-blue-600 hover:underline"
                      >
                        {b.bill_number}
                      </Link>
                    </td>
                    <td className="px-5 py-3">
                      {b.doctor_first_name
                        ? `Dr. ${b.doctor_first_name} ${b.doctor_last_name}`
                        : "—"}
                    </td>
                    <td className="px-5 py-3">
                      {new Date(b.bill_date).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3">
                      ${Number(b.total_amount).toLocaleString()}
                    </td>
                    <td className="px-5 py-3">
                      ${Number(b.amount_paid).toLocaleString()}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor(b.status)}`}
                      >
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-8 text-center text-gray-400"
                  >
                    No bills found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
