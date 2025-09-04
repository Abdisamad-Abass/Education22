import { BrowserRouter as Router, Routes, Route } from "react-router";
import { AuthProvider } from "@getmocha/users-service/react";
import HomePage from "@/react-app/pages/Home";
import AuthCallback from "@/react-app/pages/AuthCallback";
import CourseCatalog from "@/react-app/pages/CourseCatalog";
import CourseDetails from "@/react-app/pages/CourseDetails";
import Dashboard from "@/react-app/pages/Dashboard";
import InstructorDashboard from "@/react-app/pages/InstructorDashboard";
import CreateCourse from "@/react-app/pages/CreateCourse";
import EditCourse from "@/react-app/pages/EditCourse";
import LearningPlayer from "@/react-app/pages/LearningPlayer";

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/courses" element={<CourseCatalog />} />
          <Route path="/course/:id" element={<CourseDetails />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/learn/:courseId" element={<LearningPlayer />} />
          <Route path="/instructor" element={<InstructorDashboard />} />
          <Route path="/instructor/courses/new" element={<CreateCourse />} />
          <Route path="/instructor/courses/:id/edit" element={<EditCourse />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
