CREATE TABLE uni_departments (
  dept_name VARCHAR(60) PRIMARY KEY,
  building VARCHAR(40) NOT NULL,
  budget NUMERIC(12, 2) NOT NULL CHECK (budget > 0)
);

CREATE TABLE courses (
  course_id VARCHAR(10) PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  dept_name VARCHAR(60) NOT NULL REFERENCES uni_departments(dept_name),
  credits INTEGER NOT NULL CHECK (credits > 0)
);

CREATE TABLE students (
  student_id INTEGER PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  dept_name VARCHAR(60) NOT NULL REFERENCES uni_departments(dept_name)
);

CREATE TABLE enrollments (
  student_id INTEGER NOT NULL REFERENCES students(student_id),
  course_id VARCHAR(10) NOT NULL REFERENCES courses(course_id),
  semester VARCHAR(16) NOT NULL,
  grade_points NUMERIC(3, 1), -- NULL if in progress
  PRIMARY KEY (student_id, course_id, semester)
);

INSERT INTO uni_departments VALUES ('CS', 'Turing Hall', 500000), ('Math', 'Euler Hall', 300000);
INSERT INTO courses VALUES
  ('CS101', 'Intro to CS', 'CS', 4),
  ('CS301', 'Database Systems', 'CS', 4),
  ('MA101', 'Linear Algebra', 'Math', 3);
INSERT INTO students VALUES (1, 'Neha', 'CS'), (2, 'Dev', 'CS'), (3, 'Sara', 'Math');
INSERT INTO enrollments VALUES
  (1, 'CS101', 'Fall25', 9.0), (1, 'CS301', 'Spring26', 10.0), (1, 'MA101', 'Fall25', 8.0),
  (2, 'CS101', 'Fall25', 8.0), (2, 'CS301', 'Spring26', NULL),
  (3, 'MA101', 'Fall25', 9.5);
