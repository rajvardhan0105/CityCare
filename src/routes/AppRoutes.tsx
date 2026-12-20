import { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Loader } from "@/components/common/Loader";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { CitizenLayout } from "@/components/layout/CitizenLayout";
import { ProtectedRoute } from "@/routes/ProtectedRoute";
import { RoleBasedRoute } from "@/routes/RoleBasedRoute";

const Home = lazy(() => import("@/pages/public/Home").then((m) => ({ default: m.Home })));
const About = lazy(() => import("@/pages/public/About").then((m) => ({ default: m.About })));
const Contact = lazy(() => import("@/pages/public/Contact").then((m) => ({ default: m.Contact })));
const ExploreIssues = lazy(() => import("@/pages/public/ExploreIssues").then((m) => ({ default: m.ExploreIssues })));
const PublicTrack = lazy(() => import("@/pages/public/PublicTrack").then((m) => ({ default: m.PublicTrack })));

const Login = lazy(() => import("@/pages/auth/Login").then((m) => ({ default: m.Login })));
const Register = lazy(() => import("@/pages/auth/Register").then((m) => ({ default: m.Register })));
const ForgotPassword = lazy(() => import("@/pages/auth/ForgotPassword").then((m) => ({ default: m.ForgotPassword })));

const CitizenDashboard = lazy(() => import("@/pages/citizen/CitizenDashboard").then((m) => ({ default: m.CitizenDashboard })));
const AddComplaint = lazy(() => import("@/pages/citizen/AddComplaint").then((m) => ({ default: m.AddComplaint })));
const MyComplaints = lazy(() => import("@/pages/citizen/MyComplaints").then((m) => ({ default: m.MyComplaints })));
const TrackComplaint = lazy(() => import("@/pages/citizen/TrackComplaint").then((m) => ({ default: m.TrackComplaint })));
const ComplaintHistory = lazy(() => import("@/pages/citizen/ComplaintHistory").then((m) => ({ default: m.ComplaintHistory })));
const CitizenProfile = lazy(() => import("@/pages/citizen/CitizenProfile").then((m) => ({ default: m.CitizenProfile })));

const AdminDashboard = lazy(() => import("@/pages/admin/AdminDashboard").then((m) => ({ default: m.AdminDashboard })));
const ManageComplaints = lazy(() => import("@/pages/admin/ManageComplaints").then((m) => ({ default: m.ManageComplaints })));
const AssignComplaints = lazy(() => import("@/pages/admin/AssignComplaints").then((m) => ({ default: m.AssignComplaints })));
const IssueMap = lazy(() => import("@/pages/admin/IssueMap").then((m) => ({ default: m.IssueMap })));
const ManageDepartments = lazy(() => import("@/pages/admin/ManageDepartments").then((m) => ({ default: m.ManageDepartments })));
const ManageUsers = lazy(() => import("@/pages/admin/ManageUsers").then((m) => ({ default: m.ManageUsers })));
const Analytics = lazy(() => import("@/pages/admin/Analytics").then((m) => ({ default: m.Analytics })));
const AdminSettings = lazy(() => import("@/pages/admin/AdminSettings").then((m) => ({ default: m.AdminSettings })));

export function AppRoutes() {
  return (
    <Suspense fallback={<Loader fullScreen label="Loading CityCare..." />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<ExploreIssues />} />
        <Route path="/track" element={<PublicTrack />} />
        <Route path="/track/:complaintId" element={<PublicTrack />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<RoleBasedRoute allowedRoles={["citizen"]} />}>
            <Route path="/citizen" element={<CitizenLayout />}>
              <Route index element={<Navigate to="/citizen/dashboard" replace />} />
              <Route path="dashboard" element={<CitizenDashboard />} />
              <Route path="add-complaint" element={<AddComplaint />} />
              <Route path="complaints" element={<MyComplaints />} />
              <Route path="complaints/:complaintId" element={<TrackComplaint />} />
              <Route path="track" element={<TrackComplaint />} />
              <Route path="history" element={<ComplaintHistory />} />
              <Route path="profile" element={<CitizenProfile />} />
            </Route>
          </Route>

          <Route element={<RoleBasedRoute allowedRoles={["admin"]} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="complaints" element={<ManageComplaints />} />
              <Route path="complaints/:complaintId" element={<ManageComplaints />} />
              <Route path="assign" element={<AssignComplaints />} />
              <Route path="map" element={<IssueMap />} />
              <Route path="departments" element={<ManageDepartments />} />
              <Route path="users" element={<ManageUsers />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
