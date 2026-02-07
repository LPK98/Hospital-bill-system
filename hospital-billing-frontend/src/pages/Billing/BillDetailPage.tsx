import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { billingApi } from "../../api/billingApi";
import { Bill, BillItem } from "../../types/bill";
import LoadingSpinner from "../../components/LoadingSpinner";
import StatusBadge from "../../components/StatusBadge";
import { ArrowLeft, Printer, FileText } from "lucide-react";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";
import toast from "react-hot-toast";

export default function BillDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bill, setBill] = useState<Bill | null>(null);
  const [items, setItems] = useState<BillItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    loadBill();
  }, [id]);

  const loadBill = async () => {
    try {
      setLoading(true);
      const res = await billingApi.getById(Number(id));
      const billData = res.data.data!;
      setBill(billData);
      setItems(billData.items || []);
    } catch {
      toast.error("Bill not found");
      navigate("/billing");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (status: string) => {
    try {
      setUpdatingStatus(true);
      await billingApi.updateStatus(Number(id), { status });
      toast.success(`Status updated to ${status.replace("_", " ")}`);
      loadBill();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update status");
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!bill) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/billing")}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Invoice {bill.bill_number}
            </h1>
            <p className="text-gray-500 text-sm">
              {formatDate(bill.bill_date)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => window.print()}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm font-medium flex items-center gap-2"
          >
            <Printer className="h-4 w-4" /> Print
          </button>
        </div>
      </div>

      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <FileText className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                MediBill Hospital
              </h2>
              <p className="text-xs text-gray-500">Hospital Billing System</p>
            </div>
          </div>
          <StatusBadge status={bill.status} />
        </div>

        <div className="grid grid-cols-3 gap-6 pb-6 border-b">
          <div>
            <p className="text-xs text-gray-500 uppercase mb-1">Patient</p>
            <p className="text-sm font-medium text-gray-900">
              {bill.patient_first_name
                ? `${bill.patient_first_name} ${bill.patient_last_name}`
                : `Patient #${bill.patient_id}`}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase mb-1">Doctor</p>
            <p className="text-sm font-medium text-gray-900">
              {bill.doctor_first_name
                ? `Dr. ${bill.doctor_first_name} ${bill.doctor_last_name}`
                : `Doctor #${bill.doctor_id}`}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase mb-1">Bill Date</p>
            <p className="text-sm font-medium text-gray-900">
              {formatDate(bill.bill_date)}
            </p>
          </div>
        </div>

        {bill.notes && (
          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-500 uppercase mb-1">Notes</p>
            <p className="text-sm text-gray-700">{bill.notes}</p>
          </div>
        )}
      </div>

      {/* Line Items */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b bg-gray-50">
          <h3 className="font-semibold text-gray-900">Services</h3>
        </div>
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">
                #
              </th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">
                Service
              </th>
              <th className="text-center px-6 py-3 text-xs font-medium text-gray-500 uppercase">
                Qty
              </th>
              <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase">
                Unit Price
              </th>
              <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase">
                Subtotal
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {items.map((item, idx) => (
              <tr key={item.id}>
                <td className="px-6 py-3 text-sm text-gray-500">{idx + 1}</td>
                <td className="px-6 py-3 text-sm text-gray-900">
                  {item.service_name || `Service #${item.service_id}`}
                </td>
                <td className="px-6 py-3 text-center text-sm text-gray-700">
                  {item.quantity}
                </td>
                <td className="px-6 py-3 text-right text-sm text-gray-600">
                  {formatCurrency(item.unit_price)}
                </td>
                <td className="px-6 py-3 text-right text-sm font-medium text-gray-900">
                  {formatCurrency(item.total_price)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-gray-300 bg-blue-50">
              <td
                colSpan={4}
                className="px-6 py-4 text-right font-bold text-gray-900 text-base"
              >
                Total Amount
              </td>
              <td className="px-6 py-4 text-right text-xl font-bold text-blue-700">
                {formatCurrency(bill.total_amount)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Status Actions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Update Status</h3>
        <div className="flex flex-wrap gap-2">
          {["draft", "issued", "paid", "partially_paid", "cancelled"].map(
            (status) => (
              <button
                key={status}
                onClick={() => handleStatusChange(status)}
                disabled={updatingStatus || bill.status === status}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-40 ${
                  bill.status === status
                    ? "bg-blue-100 text-blue-800 ring-2 ring-blue-500"
                    : "border border-gray-300 hover:bg-gray-50 text-gray-700"
                }`}
              >
                {status
                  .replace("_", " ")
                  .replace(/\b\w/g, (c) => c.toUpperCase())}
              </button>
            ),
          )}
        </div>
      </div>
    </div>
  );
}
