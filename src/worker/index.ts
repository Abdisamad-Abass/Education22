import { Hono } from "hono";
import { cors } from "hono/cors";
import { zValidator } from "@hono/zod-validator";
import { getCookie, setCookie } from "hono/cookie";
import {
  authMiddleware,
  getOAuthRedirectUrl,
  exchangeCodeForSessionToken,
  deleteSession,
  MOCHA_SESSION_TOKEN_COOKIE_NAME,
} from "@getmocha/users-service/backend";
import {
  CreateCourseSchema,
  UpdateCourseSchema,
  CreateSectionSchema,
  CreateLessonSchema,
  UpdateProfileSchema,
} from "@/shared/types";

const app = new Hono<{ Bindings: Env }>();

app.use("*", cors({
  origin: ["http://localhost:5173"],
  credentials: true,
}));

// Auth routes
app.get('/api/oauth/google/redirect_url', async (c) => {
  const redirectUrl = await getOAuthRedirectUrl('google', {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  return c.json({ redirectUrl }, 200);
});

app.post("/api/sessions", async (c) => {
  const body = await c.req.json();

  if (!body.code) {
    return c.json({ error: "No authorization code provided" }, 400);
  }

  const sessionToken = await exchangeCodeForSessionToken(body.code, {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: true,
    maxAge: 60 * 24 * 60 * 60, // 60 days
  });

  return c.json({ success: true }, 200);
});

app.get("/api/users/me", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  
  // Get or create user profile
  const profile = await c.env.DB.prepare(
    "SELECT * FROM user_profiles WHERE user_id = ?"
  ).bind(user.id).first();

  if (!profile) {
    // Create default profile
    const result = await c.env.DB.prepare(`
      INSERT INTO user_profiles (user_id, role, display_name, avatar_url, created_at, updated_at)
      VALUES (?, 'student', ?, ?, datetime('now'), datetime('now'))
    `).bind(
      user.id,
      user.google_user_data.name || user.email.split('@')[0],
      user.google_user_data.picture
    ).run();

    const newProfile = await c.env.DB.prepare(
      "SELECT * FROM user_profiles WHERE id = ?"
    ).bind(result.meta.last_row_id).first();

    return c.json({ ...user, profile: newProfile });
  }

  return c.json({ ...user, profile });
});

app.get('/api/logout', async (c) => {
  const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);

  if (typeof sessionToken === 'string') {
    await deleteSession(sessionToken, {
      apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
      apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
    });
  }

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, '', {
    httpOnly: true,
    path: '/',
    sameSite: 'none',
    secure: true,
    maxAge: 0,
  });

  return c.json({ success: true }, 200);
});

// Profile routes
app.patch("/api/profile", authMiddleware, zValidator("json", UpdateProfileSchema), async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  const data = c.req.valid("json");

  await c.env.DB.prepare(`
    UPDATE user_profiles 
    SET display_name = COALESCE(?, display_name),
        bio = COALESCE(?, bio),
        avatar_url = COALESCE(?, avatar_url),
        updated_at = datetime('now')
    WHERE user_id = ?
  `).bind(data.display_name, data.bio, data.avatar_url, user.id).run();

  const profile = await c.env.DB.prepare(
    "SELECT * FROM user_profiles WHERE user_id = ?"
  ).bind(user.id).first();

  return c.json(profile);
});

// Categories routes
app.get("/api/categories", async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM categories ORDER BY name"
  ).all();

  return c.json(results);
});

// Courses routes - Public browse
app.get("/api/courses", async (c) => {
  const search = c.req.query("search") || "";
  const category = c.req.query("category") || "";
  const level = c.req.query("level") || "";
  
  let query = `
    SELECT c.*, cat.name as category_name, cat.slug as category_slug,
           up.display_name as instructor_name, up.avatar_url as instructor_avatar
    FROM courses c
    LEFT JOIN categories cat ON c.category_id = cat.id
    LEFT JOIN user_profiles up ON c.instructor_id = up.user_id
    WHERE c.is_published = true AND c.is_approved = true
  `;
  
  const params: any[] = [];
  
  if (search) {
    query += " AND (c.title LIKE ? OR c.description LIKE ?)";
    params.push(`%${search}%`, `%${search}%`);
  }
  
  if (category) {
    query += " AND cat.slug = ?";
    params.push(category);
  }
  
  if (level) {
    query += " AND c.level = ?";
    params.push(level);
  }
  
  query += " ORDER BY c.created_at DESC";
  
  const { results } = await c.env.DB.prepare(query).bind(...params).all();
  return c.json(results);
});

// Get single course with details
app.get("/api/courses/:id", async (c) => {
  const courseId = c.req.param("id");
  
  // Get course with instructor info
  const course = await c.env.DB.prepare(`
    SELECT c.*, cat.name as category_name, cat.slug as category_slug,
           up.display_name as instructor_name, up.avatar_url as instructor_avatar,
           up.bio as instructor_bio
    FROM courses c
    LEFT JOIN categories cat ON c.category_id = cat.id
    LEFT JOIN user_profiles up ON c.instructor_id = up.user_id
    WHERE c.id = ? AND c.is_published = true AND c.is_approved = true
  `).bind(courseId).first();

  if (!course) {
    return c.json({ error: "Course not found" }, 404);
  }

  // Get sections and lessons (only preview lessons for non-enrolled users)
  const { results: sections } = await c.env.DB.prepare(`
    SELECT s.*, 
           COUNT(l.id) as lesson_count,
           SUM(l.duration_seconds) as total_duration
    FROM sections s
    LEFT JOIN lessons l ON s.id = l.section_id
    WHERE s.course_id = ?
    GROUP BY s.id
    ORDER BY s.order_index
  `).bind(courseId).all();

  // Get preview lessons
  const { results: previewLessons } = await c.env.DB.prepare(`
    SELECT l.* FROM lessons l
    JOIN sections s ON l.section_id = s.id
    WHERE s.course_id = ? AND l.is_preview = true
    ORDER BY s.order_index, l.order_index
  `).bind(courseId).all();

  return c.json({
    ...course,
    sections,
    previewLessons
  });
});

// Instructor routes
app.get("/api/instructor/courses", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  
  const { results } = await c.env.DB.prepare(`
    SELECT c.*, cat.name as category_name
    FROM courses c
    LEFT JOIN categories cat ON c.category_id = cat.id
    WHERE c.instructor_id = ?
    ORDER BY c.created_at DESC
  `).bind(user.id).all();

  return c.json(results);
});

app.post("/api/instructor/courses", authMiddleware, zValidator("json", CreateCourseSchema), async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  const data = c.req.valid("json");
  
  // Check if user is instructor
  const profile = await c.env.DB.prepare(
    "SELECT role FROM user_profiles WHERE user_id = ?"
  ).bind(user.id).first();

  if (!profile || profile.role !== 'instructor') {
    return c.json({ error: "Only instructors can create courses" }, 403);
  }

  // Generate slug from title
  const slug = data.title.toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') + '-' + Date.now();

  const result = await c.env.DB.prepare(`
    INSERT INTO courses (
      title, slug, description, short_description, category_id, instructor_id,
      level, price_cents, currency, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
  `).bind(
    data.title,
    slug,
    data.description || null,
    data.short_description || null,
    data.category_id || null,
    user.id,
    data.level,
    data.price_cents,
    data.currency
  ).run();

  const course = await c.env.DB.prepare(
    "SELECT * FROM courses WHERE id = ?"
  ).bind(result.meta.last_row_id).first();

  return c.json(course, 201);
});

// Get course for editing
app.get("/api/instructor/courses/:id", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  const courseId = c.req.param("id");
  
  const course = await c.env.DB.prepare(
    "SELECT * FROM courses WHERE id = ? AND instructor_id = ?"
  ).bind(courseId, user.id).first();

  if (!course) {
    return c.json({ error: "Course not found" }, 404);
  }

  // Get sections with lessons
  const { results: sections } = await c.env.DB.prepare(`
    SELECT * FROM sections WHERE course_id = ? ORDER BY order_index
  `).bind(courseId).all();

  for (const section of sections) {
    const { results: lessons } = await c.env.DB.prepare(`
      SELECT * FROM lessons WHERE section_id = ? ORDER BY order_index
    `).bind(section.id).all();
    (section as any).lessons = lessons;
  }

  return c.json({ ...course, sections });
});

app.patch("/api/instructor/courses/:id", authMiddleware, zValidator("json", UpdateCourseSchema), async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  const courseId = c.req.param("id");
  const data = c.req.valid("json");

  const course = await c.env.DB.prepare(
    "SELECT * FROM courses WHERE id = ? AND instructor_id = ?"
  ).bind(courseId, user.id).first();

  if (!course) {
    return c.json({ error: "Course not found" }, 404);
  }

  const updateFields = [];
  const updateValues = [];
  
  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined) {
      updateFields.push(`${key} = ?`);
      updateValues.push(value);
    }
  });

  if (updateFields.length > 0) {
    updateFields.push('updated_at = datetime(\'now\')');
    updateValues.push(courseId);
    
    await c.env.DB.prepare(`
      UPDATE courses SET ${updateFields.join(', ')} WHERE id = ?
    `).bind(...updateValues).run();
  }

  const updatedCourse = await c.env.DB.prepare(
    "SELECT * FROM courses WHERE id = ?"
  ).bind(courseId).first();

  return c.json(updatedCourse);
});

// Sections
app.post("/api/instructor/courses/:id/sections", authMiddleware, zValidator("json", CreateSectionSchema), async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  const courseId = c.req.param("id");
  const data = c.req.valid("json");

  const course = await c.env.DB.prepare(
    "SELECT * FROM courses WHERE id = ? AND instructor_id = ?"
  ).bind(courseId, user.id).first();

  if (!course) {
    return c.json({ error: "Course not found" }, 404);
  }

  // Get next order index
  const maxOrder = await c.env.DB.prepare(
    "SELECT MAX(order_index) as max_order FROM sections WHERE course_id = ?"
  ).bind(courseId).first();

  const orderIndex = ((maxOrder?.max_order as number) || 0) + 1;

  const result = await c.env.DB.prepare(`
    INSERT INTO sections (course_id, title, description, order_index, created_at, updated_at)
    VALUES (?, ?, ?, ?, datetime('now'), datetime('now'))
  `).bind(courseId, data.title, data.description || null, orderIndex).run();

  const section = await c.env.DB.prepare(
    "SELECT * FROM sections WHERE id = ?"
  ).bind(result.meta.last_row_id).first();

  return c.json(section, 201);
});

// Lessons
app.post("/api/instructor/sections/:id/lessons", authMiddleware, zValidator("json", CreateLessonSchema), async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  const sectionId = c.req.param("id");
  const data = c.req.valid("json");

  // Verify ownership
  const section = await c.env.DB.prepare(`
    SELECT s.*, c.instructor_id FROM sections s
    JOIN courses c ON s.course_id = c.id
    WHERE s.id = ?
  `).bind(sectionId).first();

  if (!section || section.instructor_id !== user.id) {
    return c.json({ error: "Section not found" }, 404);
  }

  // Get next order index
  const maxOrder = await c.env.DB.prepare(
    "SELECT MAX(order_index) as max_order FROM lessons WHERE section_id = ?"
  ).bind(sectionId).first();

  const orderIndex = ((maxOrder?.max_order as number) || 0) + 1;

  const result = await c.env.DB.prepare(`
    INSERT INTO lessons (
      section_id, title, description, content_type, video_url, text_content,
      duration_seconds, order_index, is_preview, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
  `).bind(
    sectionId,
    data.title,
    data.description || null,
    data.content_type,
    data.video_url || null,
    data.text_content || null,
    data.duration_seconds,
    orderIndex,
    data.is_preview
  ).run();

  const lesson = await c.env.DB.prepare(
    "SELECT * FROM lessons WHERE id = ?"
  ).bind(result.meta.last_row_id).first();

  return c.json(lesson, 201);
});

// Enrollments
app.post("/api/courses/:id/enroll", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  const courseId = c.req.param("id");

  // Check if already enrolled
  const existing = await c.env.DB.prepare(
    "SELECT * FROM enrollments WHERE user_id = ? AND course_id = ?"
  ).bind(user.id, courseId).first();

  if (existing) {
    return c.json({ error: "Already enrolled" }, 400);
  }

  // For demo, we'll allow free enrollment
  const result = await c.env.DB.prepare(`
    INSERT INTO enrollments (user_id, course_id, status, enrolled_at, created_at, updated_at)
    VALUES (?, ?, 'active', datetime('now'), datetime('now'), datetime('now'))
  `).bind(user.id, courseId).run();

  // Update enrollment count
  await c.env.DB.prepare(
    "UPDATE courses SET enrollment_count = enrollment_count + 1 WHERE id = ?"
  ).bind(courseId).run();

  const enrollment = await c.env.DB.prepare(
    "SELECT * FROM enrollments WHERE id = ?"
  ).bind(result.meta.last_row_id).first();

  return c.json(enrollment, 201);
});

// Get user's enrollments
app.get("/api/my/enrollments", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }

  const { results } = await c.env.DB.prepare(`
    SELECT e.*, c.title, c.slug, c.thumbnail_url, c.description,
           up.display_name as instructor_name
    FROM enrollments e
    JOIN courses c ON e.course_id = c.id
    JOIN user_profiles up ON c.instructor_id = up.user_id
    WHERE e.user_id = ?
    ORDER BY e.enrolled_at DESC
  `).bind(user.id).all();

  return c.json(results);
});

export default app;
