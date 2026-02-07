import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { patientApi } from "../../api/patientApi";
import { Patient } from "../../types/patient";
import { formatDate } from "../../utils/formatDate";
import LoadingSpinner from "../../components/LoadingSpinner";
import {
  ArrowLeft,
  Edit,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Droplets,
} from "lucide-react";
import toast from "react-hot-toast";

export default function PatientDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    patientApi
      .getById(parseInt(id!))
      .then((res) => setPatient(res.data.data!))
      .catch(() => {
        toast.error("Patient not found");
        navigate("/patients");
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  if (loading) return <LoadingSpinner />;
  if (!patient) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate("/patients")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 text-sm"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Patients
        </button>
        <Link
          to={`/patients/${id}/edit`}
          className="bg-amber-500 text-white px-4 py-2 rounded-lg hover:bg-amber-600 text-sm font-medium flex items-center gap-2"
        >
          <Edit className="h-4 w-4" /> Edit
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-2xl font-bold text-blue-600">
            {patient.first_name[0]}
            {patient.last_name[0]}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {patient.first_name} {patient.last_name}
            </h1>
            <p className="text-gray-500">Patient ID: #{patient.id}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mt-8">
          <div className="flex items-start gap-3">
            <Calendar className="h-5 w-5 text-gray-400 mt-0.5" />
            <div>
              <p className="text-xs text-gray-500">Date of Birth</p>
              <p className="text-sm font-medium text-gray-900">
                {formatDate(patient.date_of_birth)}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="h-5 w-5 flex items-center justify-center text-gray-400 mt-0.5 text-xs font-bold">
              {patient.gender[0]}
            </div>
            <div>
              <p className="text-xs text-gray-500">Gender</p>
              <p className="text-sm font-medium text-gray-900">
                {patient.gender}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Phone className="h-5 w-5 text-gray-400 mt-0.5" />
            <div>
              <p className="text-xs text-gray-500">Phone</p>
              <p className="text-sm font-medium text-gray-900">
                {patient.phone}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Mail className="h-5 w-5 text-gray-400 mt-0.5" />
            <div>
              <p className="text-xs text-gray-500">Email</p>
              <p className="text-sm font-medium text-gray-900">
                {patient.email || "-"}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Droplets className="h-5 w-5 text-gray-400 mt-0.5" />
            <div>
              <p className="text-xs text-gray-500">Blood Group</p>
              <p className="text-sm font-medium text-gray-900">
                {patient.blood_group || "-"}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="h-5 w-5 text-gray-400 mt-0.5" />
            <div>
              <p className="text-xs text-gray-500">Address</p>
              <p className="text-sm font-medium text-gray-900">
                {patient.address || "-"}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-gray-100">
          <p className="text-xs text-gray-400">
            Registered: {formatDate(patient.created_at)}
          </p>
        </div>
      </div>
    </div>
  );
}
