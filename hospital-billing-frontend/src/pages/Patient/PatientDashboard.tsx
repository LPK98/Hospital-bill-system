import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { patientMeApi } from "../../api/meApi";
import { useAuth } from "../../context/AuthContext";
import {
  Receipt,
  DollarSign,
  Clock,
  ArrowRight,
  CreditCard,
} from "lucide-react";
import toast from "react-hot-toast";

interface PatientStats {
  totalBills: number;
  totalAmount: number;
  totalPaid: number;
  totalDue: number;
  pendingBills: number;
  recentBills: any[];
}

export default function PatientDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<PatientStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    patientMeApi
      .getStats()
      .then((res) => setStats(res.data.data))
      .catch(() => toast.error("Failed to load dashboard"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  const cards = [
    {
      label: "Total Bills",
      value: stats?.totalBills ?? 0,
      icon: Receipt,
      color: "blue",
    },
    {
      label: "Total Amount",
      value: `$${(stats?.totalAmount ?? 0).toLocaleString()}`,
      icon: DollarSign,
      color: "purple",
    },
    {
      label: "Total Paid",
      value: `$${(stats?.totalPaid ?? 0).toLocaleString()}`,
      icon: CreditCard,
      color: "green",
    },
    {
      label: "Amount Due",
      value: `$${(stats?.totalDue ?? 0).toLocaleString()}`,
      icon: Clock,
      color: "amber",
    },
  ];

  const colorMap: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    purple: "bg-purple-50 text-purple-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome, {user?.username}
        </h1>
        <p className="text-gray-500 mt-1">Your billing overview</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map((c) => (
          <div key={c.label} className="bg-white rounded-xl shadow-sm p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{c.label}</p>
                <p className="text-2xl font-bold mt-1">{c.value}</p>
              </div>
              <div className={`p-3 rounded-lg ${colorMap[c.color]}`}>
                <c.icon className="h-6 w-6" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent bills */}
      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-5 border-b flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recent Bills</h2>
          <Link
            to="/patient/bills"
            className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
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
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {stats?.recentBills?.length ? (
                stats.recentBills.map((b: any) => (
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
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          b.status === "paid"
                            ? "bg-green-100 text-green-700"
                            : b.status === "issued"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-gray-400"
                  >
                    No bills yet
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
