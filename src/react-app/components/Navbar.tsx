import { Link } from "react-router";
import { useAuth } from "@getmocha/users-service/react";
import { BookOpen, User, LogOut, Settings, PlusCircle, GraduationCap } from "lucide-react";
import type { MochaUserWithProfile } from "@/shared/types";

export default function Navbar() {
  const { user, logout } = useAuth();
  const userWithProfile = user as MochaUserWithProfile;

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <GraduationCap className="h-8 w-8 text-indigo-600" />
            <span className="text-xl font-bold text-gray-900">EduFlow</span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            <Link 
              to="/courses" 
              className="text-gray-700 hover:text-indigo-600 transition-colors duration-200"
            >
              Browse Courses
            </Link>
            
            {user && (
              <>
                <Link 
                  to="/dashboard" 
                  className="text-gray-700 hover:text-indigo-600 transition-colors duration-200"
                >
                  My Learning
                </Link>
                
                {userWithProfile?.profile?.role === 'instructor' && (
                  <Link 
                    to="/instructor" 
                    className="text-gray-700 hover:text-indigo-600 transition-colors duration-200"
                  >
                    Teach
                  </Link>
                )}
              </>
            )}
          </div>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            {user ? (
              <div className="relative group">
                <button className="flex items-center space-x-2 text-gray-700 hover:text-indigo-600 transition-colors duration-200">
                  {user.google_user_data?.picture ? (
                    <img 
                      src={user.google_user_data.picture} 
                      alt="Profile" 
                      className="w-8 h-8 rounded-full"
                    />
                  ) : (
                    <User className="w-8 h-8" />
                  )}
                  <span className="hidden md:block">
                    {userWithProfile?.profile?.display_name || user.google_user_data?.name || 'Profile'}
                  </span>
                </button>
                
                {/* Dropdown Menu */}
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  <div className="py-1">
                    <Link 
                      to="/dashboard" 
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <BookOpen className="w-4 h-4 mr-3" />
                      My Learning
                    </Link>
                    
                    {userWithProfile?.profile?.role === 'instructor' && (
                      <>
                        <Link 
                          to="/instructor" 
                          className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          <Settings className="w-4 h-4 mr-3" />
                          Instructor Dashboard
                        </Link>
                        <Link 
                          to="/instructor/courses/new" 
                          className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          <PlusCircle className="w-4 h-4 mr-3" />
                          Create Course
                        </Link>
                      </>
                    )}
                    
                    <button 
                      onClick={logout}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <LogOut className="w-4 h-4 mr-3" />
                      Sign Out
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <Link 
                to="/auth/login" 
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors duration-200"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
