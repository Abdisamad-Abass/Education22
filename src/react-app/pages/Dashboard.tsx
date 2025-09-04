import { useState, useEffect } from "react";
import { Link } from "react-router";
import { useAuth } from "@getmocha/users-service/react";
import { BookOpen, Play, Award, TrendingUp, User } from "lucide-react";
import Navbar from "@/react-app/components/Navbar";
import type { MochaUserWithProfile } from "@/shared/types";

interface Enrollment {
  id: number;
  course_id: number;
  status: string;
  progress_percent: number;
  enrolled_at: string;
  title: string;
  slug: string;
  thumbnail_url: string;
  description: string;
  instructor_name: string;
}

export default function Dashboard() {
  const { user } = useAuth();
  const userWithProfile = user as MochaUserWithProfile;
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchEnrollments();
    }
  }, [user]);

  const fetchEnrollments = async () => {
    try {
      const response = await fetch("/api/my/enrollments", {
        credentials: "include",
      });
      
      if (response.ok) {
        const data = await response.json();
        setEnrollments(data);
      }
    } catch (error) {
      console.error("Error fetching enrollments:", error);
    } finally {
      setLoading(false);
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress === 0) return 'bg-gray-200';
    if (progress < 25) return 'bg-red-200';
    if (progress < 50) return 'bg-yellow-200';
    if (progress < 75) return 'bg-blue-200';
    if (progress < 100) return 'bg-indigo-200';
    return 'bg-green-200';
  };

  const getProgressBarColor = (progress: number) => {
    if (progress === 0) return 'bg-gray-400';
    if (progress < 25) return 'bg-red-500';
    if (progress < 50) return 'bg-yellow-500';
    if (progress < 75) return 'bg-blue-500';
    if (progress < 100) return 'bg-indigo-500';
    return 'bg-green-500';
  };

  const completedCourses = enrollments.filter(e => e.status === 'completed').length;
  const activeCourses = enrollments.filter(e => e.status === 'active').length;
  const averageProgress = enrollments.length > 0 
    ? enrollments.reduce((sum, e) => sum + e.progress_percent, 0) / enrollments.length 
    : 0;

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Please sign in to view your dashboard</h1>
          <Link to="/" className="text-indigo-600 hover:text-indigo-700">
            ← Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {userWithProfile?.profile?.display_name || user.google_user_data?.name || 'Student'}!
          </h1>
          <p className="text-gray-600">Continue your learning journey</p>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Enrolled Courses</p>
                <p className="text-2xl font-bold text-gray-900">{enrollments.length}</p>
              </div>
              <BookOpen className="h-8 w-8 text-indigo-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Courses</p>
                <p className="text-2xl font-bold text-gray-900">{activeCourses}</p>
              </div>
              <Play className="h-8 w-8 text-blue-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-900">{completedCourses}</p>
              </div>
              <Award className="h-8 w-8 text-green-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Progress</p>
                <p className="text-2xl font-bold text-gray-900">{Math.round(averageProgress)}%</p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-600" />
            </div>
          </div>
        </div>

        {/* Learning Path */}
        {loading ? (
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading your courses...</p>
          </div>
        ) : enrollments.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No courses yet</h3>
            <p className="text-gray-600 mb-6">Start your learning journey by enrolling in a course</p>
            <Link
              to="/courses"
              className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Browse Courses
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900">My Courses</h2>
              <Link
                to="/courses"
                className="text-indigo-600 hover:text-indigo-700 font-medium"
              >
                Browse more courses →
              </Link>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {enrollments.map(enrollment => (
                <div key={enrollment.id} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                  {/* Course Image */}
                  <div className="aspect-video bg-gradient-to-br from-indigo-100 to-purple-100 relative">
                    {enrollment.thumbnail_url ? (
                      <img
                        src={enrollment.thumbnail_url}
                        alt={enrollment.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <BookOpen className="w-12 h-12 text-indigo-400" />
                      </div>
                    )}
                    
                    {/* Progress Badge */}
                    <div className="absolute top-4 right-4">
                      <div className={`px-2 py-1 text-xs font-medium rounded-full text-gray-800 ${getProgressColor(enrollment.progress_percent)}`}>
                        {Math.round(enrollment.progress_percent)}%
                      </div>
                    </div>
                  </div>

                  {/* Course Info */}
                  <div className="p-6">
                    <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                      {enrollment.title}
                    </h3>
                    
                    <p className="text-sm text-gray-600 mb-3">
                      by {enrollment.instructor_name}
                    </p>

                    {/* Progress Bar */}
                    <div className="mb-4">
                      <div className="flex justify-between text-sm text-gray-600 mb-1">
                        <span>Progress</span>
                        <span>{Math.round(enrollment.progress_percent)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${getProgressBarColor(enrollment.progress_percent)}`}
                          style={{ width: `${enrollment.progress_percent}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Action Button */}
                    <Link
                      to={`/learn/${enrollment.course_id}`}
                      className="w-full bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors text-center block font-medium"
                    >
                      {enrollment.progress_percent === 0 ? 'Start Learning' : 'Continue Learning'}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-8 bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <Link
              to="/courses"
              className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:border-indigo-600 hover:bg-indigo-50 transition-colors"
            >
              <BookOpen className="w-6 h-6 text-indigo-600" />
              <div>
                <p className="font-medium text-gray-900">Browse Courses</p>
                <p className="text-sm text-gray-600">Discover new learning opportunities</p>
              </div>
            </Link>

            {userWithProfile?.profile?.role !== 'instructor' && (
              <button
                onClick={() => {
                  // This would trigger a role change to instructor
                  alert("Contact support to become an instructor!");
                }}
                className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:border-purple-600 hover:bg-purple-50 transition-colors text-left"
              >
                <User className="w-6 h-6 text-purple-600" />
                <div>
                  <p className="font-medium text-gray-900">Become an Instructor</p>
                  <p className="text-sm text-gray-600">Start teaching and earning</p>
                </div>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
