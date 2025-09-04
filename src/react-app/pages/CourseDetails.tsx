import { useState, useEffect } from "react";
import { useParams, Link } from "react-router";
import { useAuth } from "@getmocha/users-service/react";
import { 
  Play, 
  Users, 
  Star, 
  BookOpen, 
  ChevronDown, 
  ChevronUp,
  CheckCircle
} from "lucide-react";
import Navbar from "@/react-app/components/Navbar";

interface CourseDetails {
  id: number;
  title: string;
  description: string;
  short_description: string;
  thumbnail_url: string;
  price_cents: number;
  currency: string;
  level: string;
  rating_avg: number;
  rating_count: number;
  enrollment_count: number;
  category_name: string;
  instructor_name: string;
  instructor_avatar: string;
  instructor_bio: string;
  sections: Section[];
  previewLessons: Lesson[];
}

interface Section {
  id: number;
  title: string;
  description: string;
  lesson_count: number;
  total_duration: number;
}

interface Lesson {
  id: number;
  title: string;
  content_type: string;
  duration_seconds: number;
  is_preview: boolean;
}

export default function CourseDetails() {
  const { id } = useParams<{ id: string }>();
  const { user, redirectToLogin } = useAuth();
  const [course, setCourse] = useState<CourseDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (id) {
      fetchCourse();
    }
  }, [id]);

  const fetchCourse = async () => {
    try {
      const response = await fetch(`/api/courses/${id}`);
      if (response.ok) {
        const data = await response.json();
        setCourse(data);
      } else {
        console.error("Course not found");
      }
    } catch (error) {
      console.error("Error fetching course:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    if (!user) {
      redirectToLogin();
      return;
    }

    setEnrolling(true);
    try {
      const response = await fetch(`/api/courses/${id}/enroll`, {
        method: "POST",
        credentials: "include",
      });

      if (response.ok) {
        // Redirect to learning interface
        window.location.href = `/learn/${id}`;
      } else {
        const error = await response.json();
        alert(error.error || "Failed to enroll");
      }
    } catch (error) {
      console.error("Error enrolling:", error);
      alert("Failed to enroll. Please try again.");
    } finally {
      setEnrolling(false);
    }
  };

  const toggleSection = (sectionId: number) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId);
    } else {
      newExpanded.add(sectionId);
    }
    setExpandedSections(newExpanded);
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const formatPrice = (cents: number, currency: string) => {
    if (cents === 0) return "Free";
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(cents / 100);
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Course Not Found</h1>
          <Link to="/courses" className="text-indigo-600 hover:text-indigo-700">
            ← Back to Course Catalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Course Header */}
            <div className="bg-white rounded-lg shadow-sm p-8 mb-8">
              <div className="flex flex-wrap gap-2 mb-4">
                {course.category_name && (
                  <span className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm">
                    {course.category_name}
                  </span>
                )}
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getLevelColor(course.level)}`}>
                  {course.level}
                </span>
              </div>

              <h1 className="text-3xl font-bold text-gray-900 mb-4">{course.title}</h1>
              
              {course.short_description && (
                <p className="text-lg text-gray-600 mb-6">{course.short_description}</p>
              )}

              {/* Stats */}
              <div className="flex flex-wrap gap-6 text-gray-600">
                {course.rating_count > 0 && (
                  <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 fill-current text-yellow-400" />
                    <span className="font-semibold">{course.rating_avg.toFixed(1)}</span>
                    <span>({course.rating_count} reviews)</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  <span>{course.enrollment_count} students</span>
                </div>
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  <span>{course.sections.length} sections</span>
                </div>
              </div>
            </div>

            {/* Course Description */}
            {course.description && (
              <div className="bg-white rounded-lg shadow-sm p-8 mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">About This Course</h2>
                <div className="prose prose-gray max-w-none">
                  <p className="text-gray-600 leading-relaxed">{course.description}</p>
                </div>
              </div>
            )}

            {/* Course Content */}
            <div className="bg-white rounded-lg shadow-sm p-8 mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Course Content</h2>
              
              <div className="space-y-4">
                {course.sections.map(section => (
                  <div key={section.id} className="border border-gray-200 rounded-lg">
                    <button
                      onClick={() => toggleSection(section.id)}
                      className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors"
                    >
                      <div>
                        <h3 className="font-medium text-gray-900">{section.title}</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          {section.lesson_count} lessons • {formatDuration(section.total_duration)}
                        </p>
                      </div>
                      {expandedSections.has(section.id) ? (
                        <ChevronUp className="w-5 h-5 text-gray-400" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-gray-400" />
                      )}
                    </button>
                    
                    {expandedSections.has(section.id) && (
                      <div className="border-t border-gray-200 bg-gray-50 p-4">
                        <p className="text-gray-600 text-sm mb-4">
                          {section.description || "Detailed lessons coming soon..."}
                        </p>
                        <div className="text-sm text-gray-500">
                          Preview lessons available after enrollment
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Instructor */}
            <div className="bg-white rounded-lg shadow-sm p-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Your Instructor</h2>
              
              <div className="flex items-start gap-4">
                {course.instructor_avatar ? (
                  <img
                    src={course.instructor_avatar}
                    alt={course.instructor_name}
                    className="w-16 h-16 rounded-full"
                  />
                ) : (
                  <div className="w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center">
                    <Users className="w-8 h-8 text-gray-600" />
                  </div>
                )}
                
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">{course.instructor_name}</h3>
                  {course.instructor_bio && (
                    <p className="text-gray-600 mt-2 leading-relaxed">{course.instructor_bio}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-8">
              {/* Course Preview */}
              <div className="bg-white rounded-lg shadow-sm overflow-hidden mb-6">
                <div className="aspect-video bg-gradient-to-br from-indigo-100 to-purple-100 relative">
                  {course.thumbnail_url ? (
                    <img
                      src={course.thumbnail_url}
                      alt={course.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Play className="w-16 h-16 text-indigo-400" />
                    </div>
                  )}
                  
                  <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
                    <button className="bg-white bg-opacity-90 text-indigo-600 rounded-full p-4 hover:bg-opacity-100 transition-all">
                      <Play className="w-8 h-8" />
                    </button>
                  </div>
                </div>

                <div className="p-6">
                  <div className="text-3xl font-bold text-gray-900 mb-4">
                    {formatPrice(course.price_cents, course.currency)}
                  </div>

                  <button
                    onClick={handleEnroll}
                    disabled={enrolling}
                    className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {enrolling ? "Enrolling..." : course.price_cents === 0 ? "Enroll for Free" : "Enroll Now"}
                  </button>

                  {course.price_cents > 0 && (
                    <p className="text-center text-sm text-gray-600 mt-3">
                      30-day money-back guarantee
                    </p>
                  )}

                  {/* What's Included */}
                  <div className="mt-6 space-y-3">
                    <h4 className="font-semibold text-gray-900">This course includes:</h4>
                    <div className="space-y-2 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span>Lifetime access</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span>Mobile and desktop access</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span>Certificate of completion</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span>Direct instructor support</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
