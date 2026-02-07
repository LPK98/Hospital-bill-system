import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { patientMeApi } from "../../api/meApi";
import { ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";

export default function PatientBillDetail() {
  const { id } = useParams();
  const [bill, setBill] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    patientMeApi
      .getBillDetail(Number(id))
      .then((res) => setBill(res.data.data))
      .catch(() => toast.error("Failed to load bill"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!bill) {
    return <p className="text-gray-500 text-center py-10">Bill not found</p>;
  }

  const statusColor =
    bill.status === "paid"
      ? "bg-green-100 text-green-700"
      : bill.status === "issued"
        ? "bg-blue-100 text-blue-700"
        : "bg-amber-100 text-amber-700";

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/patient/bills" className="p-2 hover:bg-gray-100 rounded-lg">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {bill.bill_number}
          </h1>
          <p className="text-gray-500 text-sm">
            {new Date(bill.bill_date).toLocaleDateString()}
          </p>
        </div>
        <span
          className={`ml-auto px-3 py-1 rounded-full text-sm font-medium ${statusColor}`}
        >
          {bill.status}
        </span>
      </div>

      {/* Bill info */}
      <div className="bg-white rounded-xl shadow-sm p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <p className="text-sm text-gray-500">Doctor</p>
          <p className="font-medium">
            {bill.doctor_first_name
              ? `Dr. ${bill.doctor_first_name} ${bill.doctor_last_name}`
              : "—"}
          </p>
        </div>
        <div>
          <p className="text-sm text-gray-500">Due Date</p>
          <p className="font-medium">
            {bill.due_date ? new Date(bill.due_date).toLocaleDateString() : "—"}
          </p>
        </div>
      </div>

      {/* Line items */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="p-5 border-b">
          <h2 className="text-lg font-semibold">Items</h2>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-5 py-3 text-left font-medium text-gray-500">
                Service
              </th>
              <th className="px-5 py-3 text-left font-medium text-gray-500">
                Qty
              </th>
              <th className="px-5 py-3 text-left font-medium text-gray-500">
                Unit Price
              </th>
              <th className="px-5 py-3 text-left font-medium text-gray-500">
                Total
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {bill.items?.map((item: any) => (
              <tr key={item.id}>
                <td className="px-5 py-3">
                  {item.service_name || item.description}
                </td>
                <td className="px-5 py-3">{item.quantity}</td>
                <td className="px-5 py-3">
                  ${Number(item.unit_price).toLocaleString()}
                </td>
                <td className="px-5 py-3">
                  ${Number(item.total_price).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="max-w-xs ml-auto space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Subtotal</span>
            <span className="font-medium">
              ${Number(bill.subtotal).toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Tax ({bill.tax_percent}%)</span>
            <span className="font-medium">
              ${Number(bill.tax_amount).toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Discount</span>
            <span className="font-medium text-red-600">
              -${Number(bill.discount).toLocaleString()}
            </span>
          </div>
          <div className="border-t pt-2 flex justify-between text-base">
            <span className="font-semibold">Total</span>
            <span className="font-bold">
              ${Number(bill.total_amount).toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Amount Paid</span>
            <span className="font-medium text-green-600">
              ${Number(bill.amount_paid).toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between text-base">
            <span className="font-semibold">Balance Due</span>
            <span className="font-bold text-amber-600">
              $
              {(
                Number(bill.total_amount) - Number(bill.amount_paid)
              ).toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
