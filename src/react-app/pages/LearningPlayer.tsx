import { useState, useEffect } from "react";
import { useParams } from "react-router";
import { useAuth } from "@getmocha/users-service/react";
import { 
  SkipBack, 
  SkipForward, 
  CheckCircle,
  BookOpen,
  ArrowLeft,
  FileText,
  Video,
  HelpCircle
} from "lucide-react";
import Navbar from "@/react-app/components/Navbar";

interface CourseData {
  id: number;
  title: string;
  instructor_name: string;
  sections: Section[];
  enrollment: {
    progress_percent: number;
    status: string;
  };
}

interface Section {
  id: number;
  title: string;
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
  order_index: number;
  is_completed?: boolean;
}

export default function LearningPlayer() {
  const { courseId } = useParams<{ courseId: string }>();
  const { user } = useAuth();
  const [course, setCourse] = useState<CourseData | null>(null);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (courseId && user) {
      fetchCourseData();
    }
  }, [courseId, user]);

  const fetchCourseData = async () => {
    try {
      // For demo purposes, we'll create mock data since the learning API isn't fully implemented
      const mockCourse: CourseData = {
        id: parseInt(courseId!),
        title: "Complete Web Development Bootcamp",
        instructor_name: "John Doe",
        enrollment: {
          progress_percent: 25,
          status: "active"
        },
        sections: [
          {
            id: 1,
            title: "Getting Started",
            order_index: 1,
            lessons: [
              {
                id: 1,
                title: "Welcome to the Course",
                description: "Introduction and overview of what you'll learn",
                content_type: "video",
                video_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
                text_content: "",
                duration_seconds: 300,
                order_index: 1,
                is_completed: true
              },
              {
                id: 2,
                title: "Setting Up Your Development Environment",
                description: "Learn how to install and configure your tools",
                content_type: "text",
                video_url: "",
                text_content: `# Setting Up Your Development Environment

Welcome to this comprehensive guide on setting up your development environment for web development!

## Prerequisites

Before we begin, make sure you have:
- A computer with internet access
- Administrative privileges to install software
- Basic computer skills

## Step 1: Install a Code Editor

We recommend **Visual Studio Code** as it's free, powerful, and widely used:

1. Go to [https://code.visualstudio.com/](https://code.visualstudio.com/)
2. Download the version for your operating system
3. Run the installer and follow the setup wizard
4. Launch VS Code when installation is complete

## Step 2: Install Node.js

Node.js is essential for modern web development:

1. Visit [https://nodejs.org/](https://nodejs.org/)
2. Download the LTS (Long Term Support) version
3. Run the installer
4. Verify installation by opening terminal/command prompt and typing:
   \`\`\`
   node --version
   npm --version
   \`\`\`

## Step 3: Install Git

Git is crucial for version control:

1. Go to [https://git-scm.com/](https://git-scm.com/)
2. Download Git for your platform
3. Install with default settings
4. Configure your identity:
   \`\`\`
   git config --global user.name "Your Name"
   git config --global user.email "your.email@example.com"
   \`\`\`

## Useful VS Code Extensions

Install these extensions to enhance your development experience:

- **Live Server** - Launch a development local server
- **Prettier** - Code formatter
- **Auto Rename Tag** - Automatically rename paired HTML tags
- **Bracket Pair Colorizer** - Colorize matching brackets
- **ES7+ React/Redux/React-Native snippets** - Useful code snippets

## Next Steps

Once you have everything installed, you're ready to start coding! In the next lesson, we'll create your first HTML file and explore the basics of web development.

Happy coding! 🚀`,
                duration_seconds: 600,
                order_index: 2,
                is_completed: false
              },
              {
                id: 3,
                title: "Knowledge Check: Development Tools",
                description: "Test your understanding of the development environment",
                content_type: "quiz",
                video_url: "",
                text_content: "",
                duration_seconds: 180,
                order_index: 3,
                is_completed: false
              }
            ]
          },
          {
            id: 2,
            title: "HTML Fundamentals",
            order_index: 2,
            lessons: [
              {
                id: 4,
                title: "Introduction to HTML",
                description: "Learn the basics of HTML structure and syntax",
                content_type: "video",
                video_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
                text_content: "",
                duration_seconds: 720,
                order_index: 1,
                is_completed: false
              }
            ]
          }
        ]
      };

      setCourse(mockCourse);
      
      // Set the first incomplete lesson as current, or first lesson if all complete
      const firstIncompleteLesson = mockCourse.sections
        .flatMap(s => s.lessons)
        .find(l => !l.is_completed) || mockCourse.sections[0]?.lessons[0];
      
      setCurrentLesson(firstIncompleteLesson || null);
    } catch (error) {
      console.error("Error fetching course data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getAllLessons = () => {
    if (!course) return [];
    return course.sections.flatMap(section => section.lessons);
  };

  const getCurrentLessonIndex = () => {
    if (!currentLesson) return -1;
    return getAllLessons().findIndex(lesson => lesson.id === currentLesson.id);
  };

  const navigateToLesson = (direction: 'prev' | 'next') => {
    const allLessons = getAllLessons();
    const currentIndex = getCurrentLessonIndex();
    
    if (direction === 'prev' && currentIndex > 0) {
      setCurrentLesson(allLessons[currentIndex - 1]);
    } else if (direction === 'next' && currentIndex < allLessons.length - 1) {
      setCurrentLesson(allLessons[currentIndex + 1]);
    }
  };

  const markLessonComplete = async () => {
    if (!currentLesson) return;
    
    // TODO: Implement API call to mark lesson complete
    console.log(`Marking lesson ${currentLesson.id} as complete`);
    
    // Update local state
    setCourse(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        sections: prev.sections.map(section => ({
          ...section,
          lessons: section.lessons.map(lesson => 
            lesson.id === currentLesson.id 
              ? { ...lesson, is_completed: true }
              : lesson
          )
        }))
      };
    });

    setCurrentLesson(prev => prev ? { ...prev, is_completed: true } : prev);
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getContentIcon = (contentType: string) => {
    switch (contentType) {
      case 'video': return <Video className="w-4 h-4" />;
      case 'text': return <FileText className="w-4 h-4" />;
      case 'quiz': return <HelpCircle className="w-4 h-4" />;
      default: return <BookOpen className="w-4 h-4" />;
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Please sign in to access this course</h1>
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
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Course not found or access denied</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      
      <div className="flex h-screen-minus-nav">
        {/* Sidebar - Course Content */}
        <div className="w-80 bg-white border-r border-gray-200 overflow-y-auto">
          <div className="p-4 border-b border-gray-200">
            <button 
              onClick={() => window.history.back()}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-3"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </button>
            <h1 className="font-semibold text-gray-900 text-sm line-clamp-2">{course.title}</h1>
            <p className="text-xs text-gray-600 mt-1">by {course.instructor_name}</p>
            
            {/* Progress Bar */}
            <div className="mt-3">
              <div className="flex justify-between text-xs text-gray-600 mb-1">
                <span>Progress</span>
                <span>{Math.round(course.enrollment.progress_percent)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${course.enrollment.progress_percent}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Course Sections */}
          <div>
            {course.sections.map(section => (
              <div key={section.id}>
                <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
                  <h3 className="font-medium text-gray-900 text-sm">{section.title}</h3>
                </div>
                <div>
                  {section.lessons.map(lesson => (
                    <button
                      key={lesson.id}
                      onClick={() => setCurrentLesson(lesson)}
                      className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 border-b border-gray-100 transition-colors ${
                        currentLesson?.id === lesson.id ? 'bg-indigo-50 border-indigo-200' : ''
                      }`}
                    >
                      <div className="flex-shrink-0">
                        {lesson.is_completed ? (
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        ) : currentLesson?.id === lesson.id ? (
                          <div className="w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center">
                            <div className="w-2 h-2 bg-white rounded-full"></div>
                          </div>
                        ) : (
                          <div className="w-5 h-5 border-2 border-gray-300 rounded-full"></div>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {getContentIcon(lesson.content_type)}
                          <span className="text-xs text-gray-500 capitalize">{lesson.content_type}</span>
                          {lesson.duration_seconds > 0 && (
                            <span className="text-xs text-gray-500">{formatDuration(lesson.duration_seconds)}</span>
                          )}
                        </div>
                        <p className="text-sm font-medium text-gray-900 line-clamp-2">{lesson.title}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col">
          {currentLesson ? (
            <>
              {/* Video/Content Player */}
              <div className="flex-1 bg-black flex items-center justify-center">
                {currentLesson.content_type === 'video' && currentLesson.video_url ? (
                  <video
                    className="w-full h-full max-w-full max-h-full"
                    controls
                    poster="/api/placeholder/800/450"
                  >
                    <source src={currentLesson.video_url} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                ) : currentLesson.content_type === 'text' ? (
                  <div className="w-full h-full overflow-y-auto bg-white">
                    <div className="max-w-4xl mx-auto p-8">
                      <div 
                        className="prose prose-lg max-w-none"
                        dangerouslySetInnerHTML={{ 
                          __html: currentLesson.text_content.replace(/\n/g, '<br>').replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/^# (.*$)/gim, '<h1>$1</h1>').replace(/^## (.*$)/gim, '<h2>$1</h2>').replace(/^### (.*$)/gim, '<h3>$1</h3>')
                        }}
                      />
                    </div>
                  </div>
                ) : currentLesson.content_type === 'quiz' ? (
                  <div className="w-full h-full bg-white flex items-center justify-center">
                    <div className="text-center">
                      <HelpCircle className="w-16 h-16 text-indigo-600 mx-auto mb-4" />
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">Quiz: {currentLesson.title}</h3>
                      <p className="text-gray-600 mb-6">Interactive quiz functionality coming soon!</p>
                      <button
                        onClick={markLessonComplete}
                        className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors"
                      >
                        Mark as Complete
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-white text-center">
                    <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p>Content not available</p>
                  </div>
                )}
              </div>

              {/* Controls */}
              <div className="bg-white border-t border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => navigateToLesson('prev')}
                      disabled={getCurrentLessonIndex() === 0}
                      className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <SkipBack className="w-4 h-4" />
                      Previous
                    </button>

                    <button
                      onClick={() => navigateToLesson('next')}
                      disabled={getCurrentLessonIndex() === getAllLessons().length - 1}
                      className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                      <SkipForward className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-sm text-gray-600">
                      Lesson {getCurrentLessonIndex() + 1} of {getAllLessons().length}
                    </div>
                    
                    {!currentLesson.is_completed && (
                      <button
                        onClick={markLessonComplete}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Mark Complete
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-3">
                  <h2 className="font-semibold text-gray-900">{currentLesson.title}</h2>
                  {currentLesson.description && (
                    <p className="text-gray-600 text-sm mt-1">{currentLesson.description}</p>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Select a lesson to start learning</h3>
                <p className="text-gray-600">Choose a lesson from the sidebar to begin</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
