import { z } from "zod";
import type { MochaUser } from "@getmocha/users-service/shared";

// User role enum
export const UserRole = z.enum(['student', 'instructor', 'admin']);
export type UserRoleType = z.infer<typeof UserRole>;

// Extended user type with profile
export interface MochaUserWithProfile extends MochaUser {
  profile?: UserProfile;
}

// Course level enum  
export const CourseLevel = z.enum(['beginner', 'intermediate', 'advanced']);
export type CourseLevelType = z.infer<typeof CourseLevel>;

// Content type enum
export const ContentType = z.enum(['video', 'text', 'quiz']);
export type ContentTypeType = z.infer<typeof ContentType>;

// User Profile Schema
export const UserProfileSchema = z.object({
  id: z.number(),
  user_id: z.string(),
  role: UserRole,
  display_name: z.string().nullable(),
  bio: z.string().nullable(),
  avatar_url: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});
export type UserProfile = z.infer<typeof UserProfileSchema>;

// Category Schema
export const CategorySchema = z.object({
  id: z.number(),
  name: z.string(),
  slug: z.string(),
  description: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});
export type Category = z.infer<typeof CategorySchema>;

// Course Schema
export const CourseSchema = z.object({
  id: z.number(),
  title: z.string(),
  slug: z.string(),
  description: z.string().nullable(),
  short_description: z.string().nullable(),
  thumbnail_url: z.string().nullable(),
  price_cents: z.number(),
  currency: z.string(),
  category_id: z.number().nullable(),
  instructor_id: z.string(),
  level: CourseLevel,
  language: z.string(),
  is_published: z.boolean(),
  is_approved: z.boolean(),
  rating_avg: z.number(),
  rating_count: z.number(),
  enrollment_count: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
});
export type Course = z.infer<typeof CourseSchema>;

// Section Schema
export const SectionSchema = z.object({
  id: z.number(),
  course_id: z.number(),
  title: z.string(),
  description: z.string().nullable(),
  order_index: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
});
export type Section = z.infer<typeof SectionSchema>;

// Lesson Schema
export const LessonSchema = z.object({
  id: z.number(),
  section_id: z.number(),
  title: z.string(),
  description: z.string().nullable(),
  content_type: ContentType,
  video_url: z.string().nullable(),
  text_content: z.string().nullable(),
  duration_seconds: z.number(),
  order_index: z.number(),
  is_preview: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});
export type Lesson = z.infer<typeof LessonSchema>;

// Enrollment Schema
export const EnrollmentSchema = z.object({
  id: z.number(),
  user_id: z.string(),
  course_id: z.number(),
  status: z.enum(['active', 'completed', 'cancelled']),
  progress_percent: z.number(),
  enrolled_at: z.string(),
  completed_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});
export type Enrollment = z.infer<typeof EnrollmentSchema>;

// Lesson Progress Schema
export const LessonProgressSchema = z.object({
  id: z.number(),
  user_id: z.string(),
  lesson_id: z.number(),
  enrollment_id: z.number(),
  is_completed: z.boolean(),
  completion_percent: z.number(),
  time_spent_seconds: z.number(),
  completed_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});
export type LessonProgress = z.infer<typeof LessonProgressSchema>;

// API Request/Response Schemas
export const CreateCourseSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  short_description: z.string().optional(),
  category_id: z.number().optional(),
  level: CourseLevel,
  price_cents: z.number().min(0),
  currency: z.string().default('USD'),
});
export type CreateCourseRequest = z.infer<typeof CreateCourseSchema>;

export const UpdateCourseSchema = CreateCourseSchema.partial();
export type UpdateCourseRequest = z.infer<typeof UpdateCourseSchema>;

export const CreateSectionSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
});
export type CreateSectionRequest = z.infer<typeof CreateSectionSchema>;

export const CreateLessonSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  content_type: ContentType,
  video_url: z.string().optional(),
  text_content: z.string().optional(),
  duration_seconds: z.number().min(0).default(0),
  is_preview: z.boolean().default(false),
});
export type CreateLessonRequest = z.infer<typeof CreateLessonSchema>;

export const UpdateProfileSchema = z.object({
  display_name: z.string().optional(),
  bio: z.string().optional(),
  avatar_url: z.string().optional(),
});
export type UpdateProfileRequest = z.infer<typeof UpdateProfileSchema>;

// Course with additional data for frontend
export const CourseWithDetailsSchema = CourseSchema.extend({
  category: CategorySchema.nullable(),
  instructor: UserProfileSchema,
  sections: z.array(SectionSchema.extend({
    lessons: z.array(LessonSchema),
  })),
  is_enrolled: z.boolean().optional(),
  enrollment: EnrollmentSchema.nullable().optional(),
});
export type CourseWithDetails = z.infer<typeof CourseWithDetailsSchema>;
