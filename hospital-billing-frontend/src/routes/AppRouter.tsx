import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";
import MainLayout from "../components/Layout/MainLayout";

import LoginPage from "../pages/Auth/LoginPage";
import RegisterPage from "../pages/Auth/RegisterPage";
import DashboardPage from "../pages/Dashboard/DashboardPage";
import PatientListPage from "../pages/Patients/PatientListPage";
import PatientFormPage from "../pages/Patients/PatientFormPage";
import PatientDetailPage from "../pages/Patients/PatientDetailPage";
import DoctorListPage from "../pages/Doctors/DoctorListPage";
import DoctorFormPage from "../pages/Doctors/DoctorFormPage";
import DoctorDetailPage from "../pages/Doctors/DoctorDetailPage";
import ServiceListPage from "../pages/Services/ServiceListPage";
import BillListPage from "../pages/Billing/BillListPage";
import CreateBillPage from "../pages/Billing/CreateBillPage";
import BillDetailPage from "../pages/Billing/BillDetailPage";

// Doctor pages
import DoctorDashboard from "../pages/Doctor/DoctorDashboard";
import DoctorMyPatients from "../pages/Doctor/DoctorMyPatients";
import DoctorMyBills from "../pages/Doctor/DoctorMyBills";

// Patient pages
import PatientDashboard from "../pages/Patient/PatientDashboard";
import PatientProfile from "../pages/Patient/PatientProfile";
import PatientBills from "../pages/Patient/PatientBills";
import PatientBillDetail from "../pages/Patient/PatientBillDetail";

export default function AppRouter() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Admin / Receptionist / Doctor — full management layout */}
      <Route
        element={
          <ProtectedRoute allowedRoles={["admin", "receptionist", "doctor"]}>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />

        {/* Patients CRUD */}
        <Route path="/patients" element={<PatientListPage />} />
        <Route path="/patients/new" element={<PatientFormPage />} />
        <Route path="/patients/:id" element={<PatientDetailPage />} />
        <Route path="/patients/:id/edit" element={<PatientFormPage />} />

        {/* Doctors CRUD (admin/receptionist only — doctor can still view list) */}
        <Route path="/doctors" element={<DoctorListPage />} />
        <Route path="/doctors/new" element={<DoctorFormPage />} />
        <Route path="/doctors/:id" element={<DoctorDetailPage />} />
        <Route path="/doctors/:id/edit" element={<DoctorFormPage />} />

        {/* Services */}
        <Route path="/services" element={<ServiceListPage />} />

        {/* Billing */}
        <Route path="/billing" element={<BillListPage />} />
        <Route path="/billing/new" element={<CreateBillPage />} />
        <Route path="/billing/:id" element={<BillDetailPage />} />
      </Route>

      {/* Doctor-specific pages */}
      <Route
        element={
          <ProtectedRoute allowedRoles={["doctor"]}>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
        <Route path="/doctor/my-patients" element={<DoctorMyPatients />} />
        <Route path="/doctor/my-bills" element={<DoctorMyBills />} />
      </Route>

      {/* Patient-specific pages */}
      <Route
        element={
          <ProtectedRoute allowedRoles={["patient"]}>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/patient/dashboard" element={<PatientDashboard />} />
        <Route path="/patient/profile" element={<PatientProfile />} />
        <Route path="/patient/bills" element={<PatientBills />} />
        <Route path="/patient/bills/:id" element={<PatientBillDetail />} />
      </Route>

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
