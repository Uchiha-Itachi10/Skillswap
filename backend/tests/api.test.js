/**
 * End-to-end tests for SkillSwap REST API
 * Uses Jest + Supertest
 *
 * Requires a running MongoDB instance (test database).
 * Run: npm test
 */

const request = require("supertest");
const mongoose = require("mongoose");
require("dotenv").config();

const app = require("../server");
const User = require("../models/User");
const Skill = require("../models/Skill");
const Transaction = require("../models/Transaction");

let authToken;
let userId;
let skillId;
let transactionId;
let providerToken;
let providerId;

beforeAll(async () => {
  // Use test database
  const testUri =
    process.env.MONGO_URI_TEST ||
    process.env.MONGO_URI?.replace(/\/[^/]+$/, "/skillswap_test") ||
    "mongodb://localhost:27017/skillswap_test";

  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  await mongoose.connect(testUri);

  // Clean test database
  await User.deleteMany({});
  await Skill.deleteMany({});
  await Transaction.deleteMany({});
});

afterAll(async () => {
  await User.deleteMany({});
  await Skill.deleteMany({});
  await Transaction.deleteMany({});
  await mongoose.disconnect();
});

// ─── Auth Tests ──────────────────────────────────────────────────────────────

describe("Auth Endpoints", () => {
  test("POST /api/auth/register – creates a new user", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Test User",
      email: "test@example.com",
      password: "testpass123",
      bio: "A test user for e2e tests",
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty("token");
    expect(res.body.data.name).toBe("Test User");

    authToken = res.body.data.token;
    userId = res.body.data._id;
  });

  test("POST /api/auth/register – rejects duplicate email", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Duplicate",
      email: "test@example.com",
      password: "testpass123",
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test("POST /api/auth/login – authenticates user", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: "test@example.com",
      password: "testpass123",
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.data).toHaveProperty("token");
  });

  test("POST /api/auth/login – rejects wrong password", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: "test@example.com",
      password: "wrongpassword",
    });

    expect(res.statusCode).toBe(401);
  });

  test("GET /api/auth/me – returns current user", async () => {
    const res = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${authToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.email).toBe("test@example.com");
  });

  // Create a provider user for transaction tests
  test("Register provider user", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Provider User",
      email: "provider@example.com",
      password: "providerpass123",
    });

    expect(res.statusCode).toBe(201);
    providerToken = res.body.data.token;
    providerId = res.body.data._id;
  });
});

// ─── User Tests ──────────────────────────────────────────────────────────────

describe("User Endpoints", () => {
  test("GET /api/users – lists all users", async () => {
    const res = await request(app).get("/api/users");

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBeGreaterThanOrEqual(2);
  });

  test("GET /api/users/:id – gets single user", async () => {
    const res = await request(app).get(`/api/users/${userId}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.name).toBe("Test User");
  });

  test("PUT /api/users/:id – updates own profile", async () => {
    const res = await request(app)
      .put(`/api/users/${userId}`)
      .set("Authorization", `Bearer ${authToken}`)
      .send({ bio: "Updated bio for testing" });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.bio).toBe("Updated bio for testing");
  });

  test("PUT /api/users/:id – rejects updating other's profile", async () => {
    const res = await request(app)
      .put(`/api/users/${providerId}`)
      .set("Authorization", `Bearer ${authToken}`)
      .send({ bio: "Hacker bio" });

    expect(res.statusCode).toBe(403);
  });
});

// ─── Skill Tests ─────────────────────────────────────────────────────────────

describe("Skill Endpoints", () => {
  test("POST /api/skills – creates a skill (authenticated)", async () => {
    const res = await request(app)
      .post("/api/skills")
      .set("Authorization", `Bearer ${providerToken}`)
      .send({
        title: "Test Skill: JavaScript Tutoring",
        description: "Learn modern JavaScript from scratch.",
        category: "Programming",
        level: "Beginner",
        pricePerHour: 30,
        tags: ["javascript", "es6", "web"],
        availability: "Evenings",
        deliveryMode: "Online",
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.title).toBe("Test Skill: JavaScript Tutoring");
    skillId = res.body.data._id;
  });

  test("POST /api/skills – rejects unauthenticated request", async () => {
    const res = await request(app).post("/api/skills").send({
      title: "Unauthorized Skill",
      description: "Should fail.",
      category: "Other",
      pricePerHour: 10,
    });

    expect(res.statusCode).toBe(401);
  });

  test("GET /api/skills – lists skills", async () => {
    const res = await request(app).get("/api/skills");

    expect(res.statusCode).toBe(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
  });

  test("GET /api/skills/:id – gets single skill", async () => {
    const res = await request(app).get(`/api/skills/${skillId}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.title).toContain("JavaScript Tutoring");
  });

  test("PUT /api/skills/:id – updates own skill", async () => {
    const res = await request(app)
      .put(`/api/skills/${skillId}`)
      .set("Authorization", `Bearer ${providerToken}`)
      .send({ pricePerHour: 35 });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.pricePerHour).toBe(35);
  });

  test("PUT /api/skills/:id – rejects non-owner update", async () => {
    const res = await request(app)
      .put(`/api/skills/${skillId}`)
      .set("Authorization", `Bearer ${authToken}`)
      .send({ pricePerHour: 999 });

    expect(res.statusCode).toBe(403);
  });
});

// ─── Transaction Tests ───────────────────────────────────────────────────────

describe("Transaction Endpoints", () => {
  test("POST /api/transactions – creates a transaction", async () => {
    const res = await request(app)
      .post("/api/transactions")
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        skillId,
        duration: 1.5,
        type: "paid",
        scheduledDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        notes: "Looking forward to learning JS!",
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.status).toBe("pending");
    expect(res.body.data.type).toBe("paid");
    transactionId = res.body.data._id;
  });

  test("POST /api/transactions – rejects booking own skill", async () => {
    const res = await request(app)
      .post("/api/transactions")
      .set("Authorization", `Bearer ${providerToken}`)
      .send({ skillId, duration: 1, type: "paid" });

    expect(res.statusCode).toBe(400);
  });

  test("GET /api/transactions – lists user's transactions", async () => {
    const res = await request(app)
      .get("/api/transactions")
      .set("Authorization", `Bearer ${authToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
  });

  test("GET /api/transactions/:id – gets single transaction", async () => {
    const res = await request(app)
      .get(`/api/transactions/${transactionId}`)
      .set("Authorization", `Bearer ${authToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.notes).toBe("Looking forward to learning JS!");
  });

  test("PUT /api/transactions/:id – provider accepts", async () => {
    const res = await request(app)
      .put(`/api/transactions/${transactionId}`)
      .set("Authorization", `Bearer ${providerToken}`)
      .send({ status: "accepted" });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.status).toBe("accepted");
  });

  test("PUT /api/transactions/:id – transition to in_progress", async () => {
    const res = await request(app)
      .put(`/api/transactions/${transactionId}`)
      .set("Authorization", `Bearer ${providerToken}`)
      .send({ status: "in_progress" });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.status).toBe("in_progress");
  });

  test("PUT /api/transactions/:id – complete with rating", async () => {
    const res = await request(app)
      .put(`/api/transactions/${transactionId}`)
      .set("Authorization", `Bearer ${authToken}`)
      .send({ status: "completed", rating: 5, review: "Excellent session!" });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.status).toBe("completed");
  });

  test("PUT /api/transactions/:id – rejects invalid transition", async () => {
    const res = await request(app)
      .put(`/api/transactions/${transactionId}`)
      .set("Authorization", `Bearer ${authToken}`)
      .send({ status: "pending" });

    expect(res.statusCode).toBe(400);
  });
});

// ─── Skill Deletion ──────────────────────────────────────────────────────────

describe("Skill Deletion", () => {
  test("DELETE /api/skills/:id – deletes own skill", async () => {
    const res = await request(app)
      .delete(`/api/skills/${skillId}`)
      .set("Authorization", `Bearer ${providerToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toContain("deleted");
  });
});

// ─── Edge Cases ──────────────────────────────────────────────────────────────

describe("Edge Cases & Error Handling", () => {
  test("GET /api/skills/invalidid – returns 400 for bad ID", async () => {
    const res = await request(app).get("/api/skills/invalidid");
    expect(res.statusCode).toBe(400);
  });

  test("GET /api/nonexistent – returns 404", async () => {
    const res = await request(app).get("/api/nonexistent");
    expect(res.statusCode).toBe(404);
  });

  test("Protected route without token – returns 401", async () => {
    const res = await request(app).get("/api/auth/me");
    expect(res.statusCode).toBe(401);
  });
});
