import { useEffect, useState } from "react";
import { patientMeApi } from "../../api/meApi";
import { UserCircle } from "lucide-react";
import toast from "react-hot-toast";

export default function PatientProfile() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    patientMeApi
      .getProfile()
      .then((res) => setProfile(res.data.data))
      .catch(() => toast.error("Failed to load profile"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!profile) {
    return <p className="text-gray-500 text-center py-10">Profile not found</p>;
  }

  const fields = [
    { label: "Full Name", value: `${profile.first_name} ${profile.last_name}` },
    {
      label: "Date of Birth",
      value: new Date(profile.date_of_birth).toLocaleDateString(),
    },
    { label: "Gender", value: profile.gender },
    { label: "Phone", value: profile.phone },
    { label: "Email", value: profile.email || "—" },
    { label: "Address", value: profile.address || "—" },
    { label: "Blood Group", value: profile.blood_group || "—" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <UserCircle className="h-6 w-6 text-blue-600" />
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {fields.map((f) => (
            <div key={f.label}>
              <p className="text-sm text-gray-500">{f.label}</p>
              <p className="text-base font-medium text-gray-900 mt-1">
                {f.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
