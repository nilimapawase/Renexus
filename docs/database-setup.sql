-- Create renexus database
CREATE DATABASE renexus;

-- Connect to the database
\c renexus;

-- Create users table
CREATE TABLE users (
  id UUID PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  last_login TIMESTAMP,
  status VARCHAR(20) DEFAULT 'active',
  role VARCHAR(20) DEFAULT 'user',
  profile_image TEXT
);

-- Create login_history table
CREATE TABLE login_history (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  login_time TIMESTAMP DEFAULT NOW(),
  logout_time TIMESTAMP,
  ip_address VARCHAR(50),
  device_info TEXT,
  success BOOLEAN DEFAULT true,
  failure_reason TEXT
);

-- Create user_activity_logs table
CREATE TABLE user_activity_logs (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  activity_type VARCHAR(50),
  timestamp TIMESTAMP DEFAULT NOW(),
  ip_address VARCHAR(50),
  device_info TEXT,
  details TEXT
);

-- Create projects table
CREATE TABLE projects (
  id UUID PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  start_date DATE NOT NULL,
  end_date DATE,
  status VARCHAR(20) DEFAULT 'active',
  owner_id UUID REFERENCES users(id)
);

-- Create sprints table
CREATE TABLE sprints (
  id UUID PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status VARCHAR(20) DEFAULT 'planned',
  project_id UUID REFERENCES projects(id)
);

-- Create tasks table
CREATE TABLE tasks (
  id UUID PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  status VARCHAR(20) DEFAULT 'todo',
  priority VARCHAR(20) DEFAULT 'medium',
  due_date DATE,
  estimate FLOAT,
  actual_time FLOAT,
  project_id UUID REFERENCES projects(id),
  creator_id UUID REFERENCES users(id),
  sprint_id UUID REFERENCES sprints(id)
);

-- Create task_assignees join table
CREATE TABLE task_assignees (
  task_id UUID REFERENCES tasks(id),
  user_id UUID REFERENCES users(id),
  PRIMARY KEY (task_id, user_id)
);

-- Create task_ai_suggestions table
CREATE TABLE task_ai_suggestions (
  id UUID PRIMARY KEY,
  task_id UUID REFERENCES tasks(id),
  suggestion_type VARCHAR(50) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  applied BOOLEAN DEFAULT false
); 