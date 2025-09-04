import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { useAuth } from "@getmocha/users-service/react";
import { 
  ArrowLeft, 
  Plus, 
  Edit, 
  Trash2, 
  Eye,
  AlertCircle,
  BookOpen,
  Video,
  Type,
  HelpCircle
} from "lucide-react";
import Navbar from "@/react-app/components/Navbar";
import type { MochaUserWithProfile } from "@/shared/types";

interface Course {
  id: number;
  title: string;
  description: string;
  short_description: string;
  price_cents: number;
  currency: string;
  level: string;
  is_published: boolean;
  is_approved: boolean;
  sections: Section[];
}

interface Section {
  id: number;
  title: string;
  description: string;
  order_index: number;
  lessons: Lesson[];
}

interface Lesson {
  id: number;
  title: string;
  description: string;
  content_type: string;
  video_url: string;
  text_content: string;
  duration_seconds: number;
  is_preview: boolean;
  order_index: number;
}

export default function EditCourse() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'content' | 'settings'>('content');
  const [showAddSection, setShowAddSection] = useState(false);
  const [showAddLesson, setShowAddLesson] = useState<number | null>(null);

  useEffect(() => {
    if (id) {
      fetchCourse();
    }
  }, [id]);

  const fetchCourse = async () => {
    try {
      const response = await fetch(`/api/instructor/courses/${id}`, {
        credentials: "include",
      });
      
      if (response.ok) {
        const data = await response.json();
        setCourse(data);
      } else {
        console.error("Course not found");
        navigate("/instructor");
      }
    } catch (error) {
      console.error("Error fetching course:", error);
    } finally {
      setLoading(false);
    }
  };

  const addSection = async (title: string, description: string) => {
    try {
      const response = await fetch(`/api/instructor/courses/${id}/sections`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ title, description }),
      });

      if (response.ok) {
        fetchCourse(); // Refresh course data
        setShowAddSection(false);
      }
    } catch (error) {
      console.error("Error adding section:", error);
    }
  };

  const addLesson = async (sectionId: number, lessonData: any) => {
    try {
      const response = await fetch(`/api/instructor/sections/${sectionId}/lessons`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(lessonData),
      });

      if (response.ok) {
        fetchCourse(); // Refresh course data
        setShowAddLesson(null);
      }
    } catch (error) {
      console.error("Error adding lesson:", error);
    }
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const userWithProfile = user as MochaUserWithProfile;
  if (!user || userWithProfile?.profile?.role !== 'instructor') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-20 text-center">
          <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Instructor Access Required</h1>
          <button
            onClick={() => navigate("/instructor")}
            className="text-indigo-600 hover:text-indigo-700"
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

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
          <button
            onClick={() => navigate("/instructor")}
            className="text-indigo-600 hover:text-indigo-700"
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/instructor")}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Dashboard
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{course.title}</h1>
              <p className="text-gray-600">
                {course.is_published 
                  ? course.is_approved 
                    ? "Published" 
                    : "Pending Review"
                  : "Draft"
                }
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {course.is_published && course.is_approved && (
              <a
                href={`/course/${course.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Eye className="w-4 h-4" />
                Preview
              </a>
            )}
            <button
              onClick={() => {/* TODO: Implement publish */}}
              className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              {course.is_published ? "Update" : "Publish"}
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('content')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'content'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Course Content
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'settings'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Settings
            </button>
          </nav>
        </div>

        {/* Content Tab */}
        {activeTab === 'content' && (
          <div className="space-y-6">
            {/* Course Sections */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Course Curriculum</h2>
                <button
                  onClick={() => setShowAddSection(true)}
                  className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Section
                </button>
              </div>

              {course.sections.length === 0 ? (
                <div className="text-center py-12">
                  <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No sections yet</h3>
                  <p className="text-gray-600 mb-4">Start building your course by adding sections</p>
                  <button
                    onClick={() => setShowAddSection(true)}
                    className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Your First Section
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {course.sections.map((section, sectionIndex) => (
                    <div key={section.id} className="border border-gray-200 rounded-lg">
                      <div className="p-4 bg-gray-50 border-b border-gray-200">
                        <div className="flex justify-between items-center">
                          <div>
                            <h3 className="font-medium text-gray-900">
                              Section {sectionIndex + 1}: {section.title}
                            </h3>
                            {section.description && (
                              <p className="text-sm text-gray-600 mt-1">{section.description}</p>
                            )}
                          </div>
                          <button
                            onClick={() => setShowAddLesson(section.id)}
                            className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 text-sm"
                          >
                            <Plus className="w-4 h-4" />
                            Add Lesson
                          </button>
                        </div>
                      </div>

                      {/* Lessons */}
                      <div className="p-4">
                        {section.lessons.length === 0 ? (
                          <div className="text-center py-6">
                            <p className="text-gray-500 text-sm">No lessons in this section</p>
                            <button
                              onClick={() => setShowAddLesson(section.id)}
                              className="mt-2 text-indigo-600 hover:text-indigo-700 text-sm"
                            >
                              Add your first lesson
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {section.lessons.map((lesson, lessonIndex) => (
                              <div key={lesson.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <div className="flex items-center gap-3">
                                  {lesson.content_type === 'video' ? (
                                    <Video className="w-5 h-5 text-blue-600" />
                                  ) : lesson.content_type === 'text' ? (
                                    <Type className="w-5 h-5 text-green-600" />
                                  ) : (
                                    <HelpCircle className="w-5 h-5 text-purple-600" />
                                  )}
                                  <div>
                                    <p className="font-medium text-gray-900">
                                      {lessonIndex + 1}. {lesson.title}
                                    </p>
                                    <div className="flex items-center gap-4 text-sm text-gray-600">
                                      <span>{lesson.content_type}</span>
                                      {lesson.duration_seconds > 0 && (
                                        <span>{formatDuration(lesson.duration_seconds)}</span>
                                      )}
                                      {lesson.is_preview && (
                                        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                                          Preview
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <button className="text-gray-400 hover:text-gray-600">
                                    <Edit className="w-4 h-4" />
                                  </button>
                                  <button className="text-gray-400 hover:text-red-600">
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Course Settings</h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                    <p className="text-gray-900">
                      {course.price_cents === 0 
                        ? "Free" 
                        : new Intl.NumberFormat('en-US', {
                            style: 'currency',
                            currency: course.currency,
                          }).format(course.price_cents / 100)
                      }
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Level</label>
                    <p className="text-gray-900 capitalize">{course.level}</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Publishing Status</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">Course Visibility</p>
                      <p className="text-sm text-gray-600">
                        {course.is_published 
                          ? "Your course is visible to students" 
                          : "Your course is in draft mode"
                        }
                      </p>
                    </div>
                    <div className="flex items-center">
                      <span className={`px-3 py-1 rounded-full text-sm ${
                        course.is_published 
                          ? course.is_approved
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {course.is_published 
                          ? course.is_approved 
                            ? "Published" 
                            : "Pending Review"
                          : "Draft"
                        }
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Add Section Modal */}
        {showAddSection && (
          <AddSectionModal
            onAdd={addSection}
            onClose={() => setShowAddSection(false)}
          />
        )}

        {/* Add Lesson Modal */}
        {showAddLesson && (
          <AddLessonModal
            sectionId={showAddLesson}
            onAdd={addLesson}
            onClose={() => setShowAddLesson(null)}
          />
        )}
      </div>
    </div>
  );
}

// Add Section Modal Component
function AddSectionModal({ onAdd, onClose }: { onAdd: (title: string, description: string) => void, onClose: () => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      onAdd(title.trim(), description.trim());
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Section</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Section Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Introduction to React"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of this section"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              rows={3}
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
            >
              Add Section
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Add Lesson Modal Component
function AddLessonModal({ sectionId, onAdd, onClose }: { sectionId: number, onAdd: (sectionId: number, data: any) => void, onClose: () => void }) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    content_type: "video",
    video_url: "",
    text_content: "",
    duration_seconds: 0,
    is_preview: false,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.title.trim()) {
      onAdd(sectionId, formData);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked 
             : name === 'duration_seconds' ? parseInt(value) * 60 
             : value,
    }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-screen overflow-y-auto">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Lesson</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Lesson Title</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., What is React?"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Content Type</label>
            <select
              name="content_type"
              value={formData.content_type}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="video">Video</option>
              <option value="text">Text/Article</option>
              <option value="quiz">Quiz</option>
            </select>
          </div>

          {formData.content_type === 'video' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Video URL</label>
              <input
                type="url"
                name="video_url"
                value={formData.video_url}
                onChange={handleChange}
                placeholder="https://example.com/video.mp4"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          )}

          {formData.content_type === 'text' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Text Content</label>
              <textarea
                name="text_content"
                value={formData.text_content}
                onChange={handleChange}
                placeholder="Enter your lesson content here..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                rows={6}
              />
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Duration (minutes)</label>
              <input
                type="number"
                name="duration_seconds"
                value={formData.duration_seconds / 60}
                onChange={handleChange}
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                name="is_preview"
                checked={formData.is_preview}
                onChange={handleChange}
                className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
              <label className="ml-2 text-sm text-gray-700">Free preview lesson</label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Brief description of this lesson"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
            >
              Add Lesson
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
