import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { doctorApi } from "../../api/doctorApi";
import { Doctor } from "../../types/doctor";
import LoadingSpinner from "../../components/LoadingSpinner";
import { ArrowLeft, Edit, Phone, Mail, Award, Stethoscope } from "lucide-react";
import toast from "react-hot-toast";

export default function DoctorDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDoctor();
  }, [id]);

  const loadDoctor = async () => {
    try {
      setLoading(true);
      const res = await doctorApi.getById(Number(id));
      setDoctor(res.data.data);
    } catch {
      toast.error("Doctor not found");
      navigate("/doctors");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!doctor) return null;

  const initials =
    `${doctor.first_name[0]}${doctor.last_name[0]}`.toUpperCase();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/doctors")}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Doctor Details</h1>
        </div>
        <Link
          to={`/doctors/${id}/edit`}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm font-medium flex items-center gap-2"
        >
          <Edit className="h-4 w-4" /> Edit
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center gap-4 mb-6 pb-6 border-b">
          <div className="h-16 w-16 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-xl font-bold">
            {initials}
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Dr. {doctor.first_name} {doctor.last_name}
            </h2>
            <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full">
              {doctor.specialization}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="flex items-center gap-3">
            <Stethoscope className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">Specialization</p>
              <p className="text-sm font-medium text-gray-900">
                {doctor.specialization}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Award className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">License Number</p>
              <p className="text-sm font-medium text-gray-900">
                {doctor.license_number || "-"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">Phone</p>
              <p className="text-sm font-medium text-gray-900">
                {doctor.phone || "-"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Mail className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">Email</p>
              <p className="text-sm font-medium text-gray-900">
                {doctor.email || "-"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
