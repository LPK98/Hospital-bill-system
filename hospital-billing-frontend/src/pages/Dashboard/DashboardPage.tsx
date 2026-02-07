import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { billingApi } from "../../api/billingApi";
import { DashboardStats } from "../../types/bill";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import {
  Users,
  Stethoscope,
  DollarSign,
  Clock,
  TrendingUp,
  Receipt,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const res = await billingApi.getDashboardStats();
      setStats(res.data.data!);
    } catch {
      console.error("Failed to load dashboard stats");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!stats)
    return <p className="text-gray-500">Failed to load dashboard data.</p>;

  const statCards = [
    {
      label: "Total Patients",
      value: stats.totalPatients,
      icon: Users,
      color: "bg-blue-500",
      link: "/patients",
    },
    {
      label: "Total Doctors",
      value: stats.totalDoctors,
      icon: Stethoscope,
      color: "bg-green-500",
      link: "/doctors",
    },
    {
      label: "Total Revenue",
      value: formatCurrency(stats.totalRevenue),
      icon: DollarSign,
      color: "bg-emerald-500",
      link: "/billing",
    },
    {
      label: "Pending Bills",
      value: stats.pendingBills,
      icon: Clock,
      color: "bg-orange-500",
      link: "/billing",
    },
    {
      label: "Today's Bills",
      value: stats.todayBills,
      icon: Receipt,
      color: "bg-purple-500",
      link: "/billing",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">
            Overview of your hospital billing system
          </p>
        </div>
        <Link
          to="/billing/create"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2"
        >
          <Receipt className="h-4 w-4" />
          New Bill
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {statCards.map((card) => (
          <Link
            key={card.label}
            to={card.link}
            className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 font-medium">
                  {card.label}
                </p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {card.value}
                </p>
              </div>
              <div className={`${card.color} p-3 rounded-lg`}>
                <card.icon className="h-5 w-5 text-white" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-5 w-5 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-900">
              Monthly Revenue
            </h3>
          </div>
          {stats.monthlyRevenue.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.monthlyRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `$${v}`} />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-gray-400">
              No revenue data yet
            </div>
          )}
        </div>

        {/* Recent Bills */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Receipt className="h-5 w-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-900">
                Recent Bills
              </h3>
            </div>
            <Link
              to="/billing"
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              View All
            </Link>
          </div>
          {stats.recentBills.length > 0 ? (
            <div className="space-y-3">
              {stats.recentBills.map((bill: any) => (
                <Link
                  key={bill.id}
                  to={`/billing/${bill.id}`}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors border border-gray-100"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {bill.bill_number}
                    </p>
                    <p className="text-xs text-gray-500">
                      {bill.patient_first_name} {bill.patient_last_name}{" "}
                      &middot; {formatDate(bill.bill_date)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">
                      {formatCurrency(bill.total_amount)}
                    </p>
                    <StatusBadge status={bill.status} />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-gray-400">
              No bills yet
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
