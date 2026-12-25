CREATE TABLE books (
  isbn VARCHAR(20) PRIMARY KEY,
  title VARCHAR(140) NOT NULL,
  published_year INTEGER CHECK (published_year >= 1450)
);

CREATE TABLE authors (
  author_id INTEGER PRIMARY KEY,
  author_name VARCHAR(100) NOT NULL
);

CREATE TABLE book_authors (
  isbn VARCHAR(20) NOT NULL REFERENCES books(isbn) ON DELETE CASCADE,
  author_id INTEGER NOT NULL REFERENCES authors(author_id),
  PRIMARY KEY (isbn, author_id)
);

CREATE TABLE book_copies (
  isbn VARCHAR(20) NOT NULL REFERENCES books(isbn),
  copy_no INTEGER NOT NULL,
  shelf_loc VARCHAR(20) NOT NULL,
  PRIMARY KEY (isbn, copy_no)
);

CREATE TABLE loans (
  loan_id INTEGER PRIMARY KEY,
  isbn VARCHAR(20) NOT NULL,
  copy_no INTEGER NOT NULL,
  member_name VARCHAR(80) NOT NULL,
  due_date TEXT NOT NULL,
  returned_date TEXT,
  FOREIGN KEY (isbn, copy_no) REFERENCES book_copies(isbn, copy_no)
);

INSERT INTO books VALUES ('978-0078022159', 'Database System Concepts', 2020), ('978-1492040316', 'Database Internals', 2019);
INSERT INTO authors VALUES (1, 'Silberschatz'), (2, 'Korth'), (3, 'Alex Petrov');
INSERT INTO book_authors VALUES ('978-0078022159', 1), ('978-0078022159', 2), ('978-1492040316', 3);
INSERT INTO book_copies VALUES ('978-0078022159', 1, 'A-12'), ('978-0078022159', 2, 'A-12'), ('978-1492040316', 1, 'B-04');
INSERT INTO loans VALUES (1, '978-0078022159', 1, 'Riya', '2026-04-10', NULL), (2, '978-1492040316', 1, 'Aman', '2026-04-05', '2026-04-04');
