-- PostgreSQL-compatible SQL converted from MySQL schema

-- Table structure for table "cerebras_api_key_stats"
CREATE TABLE "cerebras_api_key_stats" (
  "id" SERIAL PRIMARY KEY,
  "entered_at" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table structure for table "chat_messages"
CREATE TABLE "chat_messages" (
  "id" SERIAL PRIMARY KEY,
  "session_id" INT,
  "user_id" INT,
  "message" TEXT NOT NULL,
  "created_at" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table structure for table "chat_sessions"
CREATE TABLE "chat_sessions" (
  "id" SERIAL PRIMARY KEY,
  "user_id" INT,
  "title" VARCHAR(255),
  "created_at" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table structure for table "feature_comments"
CREATE TABLE "feature_comments" (
  "id" SERIAL PRIMARY KEY,
  "request_id" INT,
  "user_id" INT,
  "body" TEXT NOT NULL,
  "created_at" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table structure for table "feature_requests"
CREATE TABLE "feature_requests" (
  "id" SERIAL PRIMARY KEY,
  "user_id" INT,
  "title" VARCHAR(255) NOT NULL,
  "description" TEXT NOT NULL,
  "created_at" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table structure for table "support_answers"
CREATE TABLE "support_answers" (
  "id" SERIAL PRIMARY KEY,
  "question_id" INT,
  "user_id" INT,
  "body" TEXT NOT NULL
);