require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User.model');
const Task = require('../models/Task.model');
const { MONGO_URI } = require('../config/env');

// ─── Users ────────────────────────────────────────────────────────────────────

const USERS = [
  // Admins
  { name: 'Alice Chen',      email: 'alice@test.com',   password: 'Admin@123',   role: 'admin',   isActive: true  },
  { name: 'Bob Sharma',      email: 'bob@test.com',     password: 'Admin@123',   role: 'admin',   isActive: true  },

  // Managers
  { name: 'Carol Davis',     email: 'carol@test.com',   password: 'Manager@123', role: 'manager', isActive: true  },
  { name: 'David Park',      email: 'david@test.com',   password: 'Manager@123', role: 'manager', isActive: true  },
  { name: 'Eva Müller',      email: 'eva@test.com',     password: 'Manager@123', role: 'manager', isActive: true  },

  // Regular users
  { name: 'Frank Okonkwo',   email: 'frank@test.com',   password: 'User@1234',   role: 'user',    isActive: true  },
  { name: 'Grace Kim',       email: 'grace@test.com',   password: 'User@1234',   role: 'user',    isActive: true  },
  { name: 'Hiro Tanaka',     email: 'hiro@test.com',    password: 'User@1234',   role: 'user',    isActive: true  },
  { name: 'Iris Patel',      email: 'iris@test.com',    password: 'User@1234',   role: 'user',    isActive: true  },
  { name: 'Jake Torres',     email: 'jake@test.com',    password: 'User@1234',   role: 'user',    isActive: true  },
  { name: 'Kemi Adeyemi',    email: 'kemi@test.com',    password: 'User@1234',   role: 'user',    isActive: true  },
  { name: 'Liam O\'Brien',   email: 'liam@test.com',    password: 'User@1234',   role: 'user',    isActive: true  },

  // Inactive user (tests deactivation flow)
  { name: 'Mia Deactivated', email: 'mia@test.com',     password: 'User@1234',   role: 'user',    isActive: false },

  // Legacy accounts (keep original test credentials working)
  { name: 'Admin User',      email: 'admin@test.com',   password: 'Admin@123',   role: 'admin',   isActive: true  },
  { name: 'Manager User',    email: 'manager@test.com', password: 'Manager@123', role: 'manager', isActive: true  },
  { name: 'Regular User',    email: 'user@test.com',    password: 'User@1234',   role: 'user',    isActive: true  },
];

// ─── Task templates ────────────────────────────────────────────────────────────

const TASK_TEMPLATES = [
  // Pending – high priority
  { title: 'Set up CI/CD pipeline',            description: 'Configure GitHub Actions for automated testing and deployment to staging.', status: 'pending',     priority: 'high',   daysFromNow: 3  },
  { title: 'Security audit on auth module',    description: 'Review JWT handling, token storage, and bcrypt rounds for vulnerabilities.', status: 'pending',     priority: 'high',   daysFromNow: 5  },
  { title: 'Database index optimisation',      description: 'Add compound indexes for frequently queried fields (userId+status, email).', status: 'pending',     priority: 'high',   daysFromNow: 2  },
  { title: 'Implement rate limiting tests',    description: 'Write integration tests for auth rate limiter to prevent bypass.',           status: 'pending',     priority: 'high',   daysFromNow: 4  },
  { title: 'API load testing',                 description: 'Run k6 load tests on /tasks and /users endpoints. Target 500 req/sec.',      status: 'pending',     priority: 'high',   daysFromNow: 7  },

  // Pending – medium priority
  { title: 'Add Swagger examples for tasks',   description: 'Enrich OpenAPI spec with realistic request/response examples.',              status: 'pending',     priority: 'medium', daysFromNow: 10 },
  { title: 'Migrate to Postgres',              description: 'Evaluate Postgres as an alternative to MongoDB for relational workloads.',   status: 'pending',     priority: 'medium', daysFromNow: 30 },
  { title: 'Design onboarding email flow',     description: 'Send welcome email after registration using Nodemailer + SendGrid.',         status: 'pending',     priority: 'medium', daysFromNow: 14 },
  { title: 'Build admin analytics dashboard',  description: 'Show task completion rates and active user counts per week.',               status: 'pending',     priority: 'medium', daysFromNow: 21 },
  { title: 'Write API integration tests',      description: 'Use Supertest + Jest to cover all /api/v1 endpoints.',                      status: 'pending',     priority: 'medium', daysFromNow: 8  },
  { title: 'Add dark mode support',            description: 'Implement CSS variable toggling for dark theme across the frontend.',        status: 'pending',     priority: 'medium', daysFromNow: 12 },
  { title: 'Mobile responsive layout',         description: 'Fix sidebar collapse and table overflow on screens < 768px.',               status: 'pending',     priority: 'medium', daysFromNow: 6  },

  // Pending – low priority
  { title: 'Update npm dependencies',          description: 'Audit and upgrade all packages to latest compatible versions.',             status: 'pending',     priority: 'low',    daysFromNow: 20 },
  { title: 'Add keyboard navigation',          description: 'Support tab/enter/escape shortcuts in modals and forms.',                   status: 'pending',     priority: 'low',    daysFromNow: 25 },
  { title: 'Document deployment steps',        description: 'Write a production deployment guide for Render + Vercel.',                  status: 'pending',     priority: 'low',    daysFromNow: 15 },

  // In-progress
  { title: 'Implement Redis caching',          description: 'Cache /tasks and /users list responses in Redis with 60s TTL.',             status: 'in-progress', priority: 'high',   daysFromNow: 2  },
  { title: 'Refactor task service layer',      description: 'Extract shared owner-check logic into a reusable helper.',                  status: 'in-progress', priority: 'medium', daysFromNow: 3  },
  { title: 'Frontend error boundary',          description: 'Wrap page-level components in React error boundaries for graceful crashes.', status: 'in-progress', priority: 'medium', daysFromNow: 4  },
  { title: 'Add file upload to profile',       description: 'Allow users to upload an avatar. Store in S3 or Cloudinary.',              status: 'in-progress', priority: 'low',    daysFromNow: 10 },
  { title: 'Pagination cursor-based upgrade',  description: 'Replace skip/limit with cursor pagination for large datasets.',             status: 'in-progress', priority: 'high',   daysFromNow: 5  },
  { title: 'Docker compose setup',             description: 'Write docker-compose.yml for local dev: server + client + mongo.',          status: 'in-progress', priority: 'medium', daysFromNow: 7  },
  { title: 'Task due date reminder emails',    description: 'Send email 24h before task due date via cron job.',                         status: 'in-progress', priority: 'medium', daysFromNow: 8  },

  // Completed
  { title: 'JWT authentication system',        description: 'Implemented access + refresh token strategy with httpOnly cookies.',        status: 'completed',   priority: 'high',   daysFromNow: -5 },
  { title: 'Role-based access control',        description: 'Admin, Manager, User roles enforced across all API endpoints.',             status: 'completed',   priority: 'high',   daysFromNow: -3 },
  { title: 'User registration endpoint',       description: 'POST /api/v1/auth/register with validation and bcrypt hashing.',            status: 'completed',   priority: 'high',   daysFromNow: -2 },
  { title: 'Helmet security headers',          description: 'Added Helmet middleware for XSS, clickjacking, MIME protection.',           status: 'completed',   priority: 'high',   daysFromNow: -1 },
  { title: 'Express rate limiter',             description: '20 req/15min on auth routes, 200 globally, with JSON error responses.',     status: 'completed',   priority: 'high',   daysFromNow: -1 },
  { title: 'Swagger API documentation',        description: 'Full OpenAPI 3.0 spec with auth, users, tasks and schemas at /api-docs.',   status: 'completed',   priority: 'medium', daysFromNow: -2 },
  { title: 'Task CRUD endpoints',              description: 'GET/POST/PUT/DELETE /api/v1/tasks with owner-based access control.',        status: 'completed',   priority: 'high',   daysFromNow: -4 },
  { title: 'MongoDB schema design',            description: 'User + Task models with indexes, soft delete, and audit fields.',           status: 'completed',   priority: 'medium', daysFromNow: -6 },
  { title: 'React frontend routing',           description: 'Protected routes, role guards, and redirect logic with React Router v6.',   status: 'completed',   priority: 'medium', daysFromNow: -3 },
  { title: 'Axios refresh interceptor',        description: 'Auto-retry failed 401 requests after silently refreshing access token.',    status: 'completed',   priority: 'high',   daysFromNow: -2 },
  { title: 'Seed script with demo data',       description: 'Multi-role users + realistic tasks with varied statuses and priorities.',   status: 'completed',   priority: 'low',    daysFromNow: -1 },
];

// ─── Helpers ───────────────────────────────────────────────────────────────────

const dueDate = (daysFromNow) => {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d;
};

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// ─── Seed ──────────────────────────────────────────────────────────────────────

const seed = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB\n');

    // ── Users ──────────────────────────────────────────────────────────────────
    console.log('Seeding users...');
    const createdUsers = {};

    for (const userData of USERS) {
      let user = await User.findOne({ email: userData.email });
      if (user) {
        console.log(`  skip  ${userData.email} (exists)`);
      } else {
        const hashed = await bcrypt.hash(userData.password, 12);
        user = await User.create({ ...userData, password: hashed });
        console.log(`  ✓     ${userData.email} [${userData.role}]${userData.isActive ? '' : ' (inactive)'}`);
      }
      createdUsers[userData.email] = user;
    }

    // ── Tasks ──────────────────────────────────────────────────────────────────
    console.log('\nSeeding tasks...');

    const userAccounts = Object.values(createdUsers).filter((u) => u.role === 'user' && u.isActive);
    const adminAccounts = Object.values(createdUsers).filter((u) => u.role === 'admin');
    const managerAccounts = Object.values(createdUsers).filter((u) => u.role === 'manager');
    const allAccounts = [...adminAccounts, ...managerAccounts, ...userAccounts];

    const existingTaskCount = await Task.countDocuments();
    if (existingTaskCount > 0) {
      console.log(`  Tasks already seeded (${existingTaskCount} found) — skipping task seed.`);
      console.log('  Run with --force to wipe and re-seed tasks.\n');
    } else {
      let taskCount = 0;

      for (const template of TASK_TEMPLATES) {
        // Assign each task to a random user-level account for realism,
        // but every 3rd task goes to an admin or manager so all roles have tasks.
        const owner = taskCount % 3 === 0 ? pick(allAccounts) : pick(userAccounts);
        const creator = pick(adminAccounts);

        await Task.create({
          title: template.title,
          description: template.description,
          status: template.status,
          priority: template.priority,
          dueDate: dueDate(template.daysFromNow),
          userId: owner._id,
          createdBy: creator._id,
        });

        console.log(`  ✓  [${template.status.padEnd(11)}][${template.priority.padEnd(6)}] ${template.title}`);
        taskCount++;
      }

      // Extra personal tasks for each regular user so their task list isn't sparse
      const personalTasks = [
        { title: 'Review project requirements',   status: 'completed',   priority: 'high'   },
        { title: 'Write unit tests',              status: 'in-progress', priority: 'medium' },
        { title: 'Update personal profile info',  status: 'pending',     priority: 'low'    },
        { title: 'Attend team standup',           status: 'completed',   priority: 'medium' },
        { title: 'Submit weekly progress report', status: 'pending',     priority: 'medium' },
      ];

      for (const user of userAccounts) {
        for (const t of personalTasks) {
          await Task.create({
            title: t.title,
            description: `Personal task for ${user.name}.`,
            status: t.status,
            priority: t.priority,
            dueDate: dueDate(Math.floor(Math.random() * 14) - 3),
            userId: user._id,
            createdBy: user._id,
          });
        }
        taskCount += personalTasks.length;
      }

      console.log(`\n  Total tasks created: ${taskCount}`);
    }

    // ── Summary ────────────────────────────────────────────────────────────────
    const userCount = await User.countDocuments();
    const taskTotal = await Task.countDocuments();

    console.log('\n════════════════════════════════════════════════');
    console.log('  Seed complete!');
    console.log(`  Users: ${userCount}  |  Tasks: ${taskTotal}`);
    console.log('════════════════════════════════════════════════');
    console.log('\n  Quick-login credentials:');
    console.log('  ┌───────────┬──────────────────────┬──────────────┐');
    console.log('  │ Role      │ Email                │ Password     │');
    console.log('  ├───────────┼──────────────────────┼──────────────┤');
    console.log('  │ Admin     │ alice@test.com        │ Admin@123    │');
    console.log('  │ Admin     │ admin@test.com        │ Admin@123    │');
    console.log('  │ Manager   │ carol@test.com        │ Manager@123  │');
    console.log('  │ Manager   │ manager@test.com      │ Manager@123  │');
    console.log('  │ User      │ frank@test.com        │ User@1234    │');
    console.log('  │ User      │ user@test.com         │ User@1234    │');
    console.log('  │ Inactive  │ mia@test.com          │ User@1234    │');
    console.log('  └───────────┴──────────────────────┴──────────────┘');
  } catch (err) {
    console.error('\nSeed failed:', err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

seed();
