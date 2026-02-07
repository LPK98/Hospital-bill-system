import { useEffect, useState } from "react";
import { doctorMeApi } from "../../api/meApi";
import { Users } from "lucide-react";
import toast from "react-hot-toast";

export default function DoctorMyPatients() {
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    doctorMeApi
      .getPatients()
      .then((res) => setPatients(res.data.data || []))
      .catch(() => toast.error("Failed to load patients"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Users className="h-6 w-6 text-blue-600" />
        <h1 className="text-2xl font-bold text-gray-900">My Patients</h1>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-5 py-3 text-left font-medium text-gray-500">
                  Name
                </th>
                <th className="px-5 py-3 text-left font-medium text-gray-500">
                  Gender
                </th>
                <th className="px-5 py-3 text-left font-medium text-gray-500">
                  Phone
                </th>
                <th className="px-5 py-3 text-left font-medium text-gray-500">
                  Email
                </th>
                <th className="px-5 py-3 text-left font-medium text-gray-500">
                  Blood Group
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {patients.length ? (
                patients.map((p: any) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-5 py-3 font-medium">
                      {p.first_name} {p.last_name}
                    </td>
                    <td className="px-5 py-3">{p.gender}</td>
                    <td className="px-5 py-3">{p.phone}</td>
                    <td className="px-5 py-3">{p.email || "—"}</td>
                    <td className="px-5 py-3">{p.blood_group || "—"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-gray-400"
                  >
                    No patients found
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
