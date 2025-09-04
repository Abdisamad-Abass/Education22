
-- Insert sample categories
INSERT INTO categories (name, slug, description, created_at, updated_at) VALUES
('Web Development', 'web-development', 'Learn to build websites and web applications', datetime('now'), datetime('now')),
('Data Science', 'data-science', 'Analyze data and build machine learning models', datetime('now'), datetime('now')),
('Mobile Development', 'mobile-development', 'Create mobile apps for iOS and Android', datetime('now'), datetime('now')),
('Design', 'design', 'UI/UX design and graphic design courses', datetime('now'), datetime('now')),
('Business', 'business', 'Business skills and entrepreneurship', datetime('now'), datetime('now'));

-- Insert sample instructor profile
INSERT INTO user_profiles (user_id, role, display_name, bio, created_at, updated_at) VALUES
('instructor_demo_001', 'instructor', 'Sarah Johnson', 'Full-stack developer with 10+ years of experience. Passionate about teaching modern web technologies.', datetime('now'), datetime('now'));

-- Insert sample course
INSERT INTO courses (
  title, slug, description, short_description, thumbnail_url, price_cents, currency,
  category_id, instructor_id, level, is_published, is_approved, rating_avg, rating_count,
  enrollment_count, created_at, updated_at
) VALUES (
  'Complete React Development Course',
  'complete-react-development-course',
  'Master React from the ground up! This comprehensive course covers everything from React basics to advanced concepts like hooks, context, and performance optimization. You''ll build real-world projects and learn industry best practices.',
  'Learn React.js from beginner to advanced with hands-on projects',
  'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&h=450&fit=crop',
  4999,
  'USD',
  1,
  'instructor_demo_001',
  'intermediate',
  true,
  true,
  4.8,
  127,
  1250,
  datetime('now'),
  datetime('now')
);

-- Insert course sections
INSERT INTO sections (course_id, title, description, order_index, created_at, updated_at) VALUES
(1, 'React Fundamentals', 'Learn the core concepts of React including components, JSX, and props', 1, datetime('now'), datetime('now')),
(1, 'State Management', 'Master React hooks and state management patterns', 2, datetime('now'), datetime('now')),
(1, 'Advanced Topics', 'Performance optimization, testing, and deployment', 3, datetime('now'), datetime('now'));

-- Insert sample lessons
INSERT INTO lessons (
  section_id, title, description, content_type, video_url, text_content,
  duration_seconds, order_index, is_preview, created_at, updated_at
) VALUES
(1, 'What is React?', 'Introduction to React and its ecosystem', 'video', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', '', 480, 1, true, datetime('now'), datetime('now')),
(1, 'Setting Up Your Environment', 'Install Node.js, npm, and create your first React app', 'video', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', '', 720, 2, true, datetime('now'), datetime('now')),
(1, 'JSX Fundamentals', 'Understanding JSX syntax and how to write it effectively', 'video', '', '', 600, 3, false, datetime('now'), datetime('now')),
(2, 'useState Hook', 'Learn how to manage component state with the useState hook', 'video', '', '', 540, 1, false, datetime('now'), datetime('now')),
(2, 'useEffect Hook', 'Master side effects and lifecycle methods with useEffect', 'video', '', '', 780, 2, false, datetime('now'), datetime('now')),
(3, 'Performance Optimization', 'Learn React.memo, useMemo, and useCallback for better performance', 'video', '', '', 900, 1, false, datetime('now'), datetime('now'));

-- Insert more sample courses
INSERT INTO courses (
  title, slug, description, short_description, thumbnail_url, price_cents, currency,
  category_id, instructor_id, level, is_published, is_approved, rating_avg, rating_count,
  enrollment_count, created_at, updated_at
) VALUES 
(
  'Python for Data Science',
  'python-for-data-science',
  'Learn Python programming specifically for data science applications. Cover pandas, numpy, matplotlib, and scikit-learn.',
  'Master Python for data analysis and machine learning',
  'https://images.unsplash.com/photo-1526379879527-8559ecfcaec0?w=800&h=450&fit=crop',
  3999,
  'USD',
  2,
  'instructor_demo_001',
  'beginner',
  true,
  true,
  4.6,
  89,
  567,
  datetime('now'),
  datetime('now')
),
(
  'Mobile App Design Fundamentals',
  'mobile-app-design-fundamentals',
  'Design beautiful and user-friendly mobile applications. Learn design principles, prototyping tools, and user experience best practices.',
  'Create stunning mobile app designs from scratch',
  'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&h=450&fit=crop',
  2999,
  'USD',
  4,
  'instructor_demo_001',
  'beginner',
  true,
  true,
  4.7,
  156,
  892,
  datetime('now'),
  datetime('now')
);
