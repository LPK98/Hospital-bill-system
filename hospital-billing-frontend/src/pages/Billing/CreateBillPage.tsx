import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { billingApi } from "../../api/billingApi";
import { patientApi } from "../../api/patientApi";
import { doctorApi } from "../../api/doctorApi";
import { serviceApi } from "../../api/serviceApi";
import { Patient } from "../../types/patient";
import { Doctor } from "../../types/doctor";
import { Service } from "../../types/service";
import { ArrowLeft, Plus, Trash2, Save } from "lucide-react";
import { formatCurrency } from "../../utils/formatCurrency";
import toast from "react-hot-toast";

interface LineItem {
  service_id: number;
  service_name: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

export default function CreateBillPage() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [saving, setSaving] = useState(false);

  const [patientId, setPatientId] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<LineItem[]>([]);
  const [selectedServiceId, setSelectedServiceId] = useState("");

  useEffect(() => {
    Promise.all([
      patientApi.getAll({ page: 1, limit: 200 }),
      doctorApi.getAll({ page: 1, limit: 200 }),
      serviceApi.getAllActive(),
    ])
      .then(([pRes, dRes, sRes]) => {
        setPatients(pRes.data.data);
        setDoctors(dRes.data.data);
        setServices(sRes.data.data);
      })
      .catch(() => toast.error("Failed to load data"));
  }, []);

  const addItem = () => {
    if (!selectedServiceId) return;
    const svc = services.find((s) => s.id === Number(selectedServiceId));
    if (!svc) return;
    if (items.find((i) => i.service_id === svc.id)) {
      toast.error("Service already added");
      return;
    }
    setItems((prev) => [
      ...prev,
      {
        service_id: svc.id,
        service_name: svc.name,
        quantity: 1,
        unit_price: svc.unit_price,
        subtotal: svc.unit_price,
      },
    ]);
    setSelectedServiceId("");
  };

  const updateQuantity = (idx: number, qty: number) => {
    if (qty < 1) return;
    setItems((prev) =>
      prev.map((item, i) =>
        i === idx
          ? { ...item, quantity: qty, subtotal: qty * item.unit_price }
          : item,
      ),
    );
  };

  const removeItem = (idx: number) =>
    setItems((prev) => prev.filter((_, i) => i !== idx));

  const totalAmount = items.reduce((sum, i) => sum + i.subtotal, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId || !doctorId) {
      toast.error("Select patient and doctor");
      return;
    }
    if (items.length === 0) {
      toast.error("Add at least one service");
      return;
    }
    try {
      setSaving(true);
      await billingApi.create({
        patient_id: Number(patientId),
        doctor_id: Number(doctorId),
        notes,
        items: items.map((i) => ({
          service_id: i.service_id,
          quantity: i.quantity,
          unit_price: i.unit_price,
        })),
      });
      toast.success("Bill created");
      navigate("/billing");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to create bill");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate("/billing")}
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Create New Bill</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Patient & Doctor */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Bill Information
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Patient *
              </label>
              <select
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                <option value="">Select patient</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.first_name} {p.last_name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Attending Doctor *
              </label>
              <select
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                <option value="">Select doctor</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    Dr. {d.first_name} {d.last_name} — {d.specialization}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
              placeholder="Any additional notes..."
            />
          </div>
        </div>

        {/* Line Items */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Services / Line Items
          </h2>
          <div className="flex gap-3 mb-4">
            <select
              value={selectedServiceId}
              onChange={(e) => setSelectedServiceId(e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            >
              <option value="">Select service to add</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} — {formatCurrency(s.unit_price)}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={addItem}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium flex items-center gap-2"
            >
              <Plus className="h-4 w-4" /> Add
            </button>
          </div>

          {items.length === 0 ? (
            <div className="text-center text-gray-400 py-8 border-2 border-dashed border-gray-200 rounded-lg">
              No services added yet. Select a service above and click Add.
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-4 py-2 text-xs font-medium text-gray-500 uppercase">
                    Service
                  </th>
                  <th className="text-center px-4 py-2 text-xs font-medium text-gray-500 uppercase">
                    Qty
                  </th>
                  <th className="text-right px-4 py-2 text-xs font-medium text-gray-500 uppercase">
                    Unit Price
                  </th>
                  <th className="text-right px-4 py-2 text-xs font-medium text-gray-500 uppercase">
                    Subtotal
                  </th>
                  <th className="px-4 py-2"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {items.map((item, idx) => (
                  <tr key={item.service_id}>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {item.service_name}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) =>
                          updateQuantity(idx, Number(e.target.value))
                        }
                        className="w-16 text-center border border-gray-300 rounded-lg px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                    </td>
                    <td className="px-4 py-3 text-right text-sm text-gray-600">
                      {formatCurrency(item.unit_price)}
                    </td>
                    <td className="px-4 py-3 text-right text-sm font-medium text-gray-900">
                      {formatCurrency(item.subtotal)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => removeItem(idx)}
                        className="p-1 text-red-500 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-gray-300">
                  <td
                    colSpan={3}
                    className="px-4 py-3 text-right font-semibold text-gray-900"
                  >
                    Total Amount:
                  </td>
                  <td className="px-4 py-3 text-right text-lg font-bold text-blue-700">
                    {formatCurrency(totalAmount)}
                  </td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          )}
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate("/billing")}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm font-medium flex items-center gap-2"
          >
            <Save className="h-4 w-4" />{" "}
            {saving ? "Creating..." : "Create Bill"}
          </button>
        </div>
      </form>
    </div>
  );
}
