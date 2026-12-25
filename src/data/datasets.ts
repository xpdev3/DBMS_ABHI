export interface Dataset {
  slug: string;
  name: string;
  domain: string;
  description: string;
  defaultQuery: string;
  tables: string[];
}

export const datasets: Dataset[] = [
  {
    slug: 'atlasmart_db', name: 'AtlasMart', domain: 'E-commerce',
    description: 'A connected shop schema with categories, products, customers, and orders.',
    tables: ['categories', 'sellers', 'products', 'customers', 'orders', 'order_items'],
    defaultQuery: 'SELECT c.name AS category, p.name AS product, p.price\nFROM products p\nJOIN categories c ON c.category_id = p.category_id\nORDER BY p.price DESC;',
  },
  {
    slug: 'bank_db', name: 'Bank Ledger', domain: 'Banking',
    description: 'An append-only double-entry ledger for practicing transaction invariants.',
    tables: ['bank_customers', 'accounts', 'journal_entries', 'ledger_lines'],
    defaultQuery: 'SELECT journal_id, SUM(debit) AS total_debit, SUM(credit) AS total_credit\nFROM ledger_lines\nGROUP BY journal_id;',
  },
  {
    slug: 'railgrid_db', name: 'RailGrid', domain: 'Railway reservations',
    description: 'Train seats and bookings with confirmed, cancelled, and waitlisted states.',
    tables: ['stations', 'trains', 'seats', 'bookings'],
    defaultQuery: 'SELECT s.seat_id, s.coach, s.seat_no, b.status\nFROM seats s\nLEFT JOIN bookings b ON b.seat_id = s.seat_id\nORDER BY s.seat_id;',
  },
  {
    slug: 'hospital_db', name: 'Care Records', domain: 'Healthcare',
    description: 'Departments, doctors, shifts, and admissions with temporal edge cases.',
    tables: ['departments', 'doctors', 'on_call_shifts', 'admissions'],
    defaultQuery: 'SELECT d.full_name, COUNT(a.admission_id) AS active_patients\nFROM doctors d\nLEFT JOIN admissions a ON a.doctor_id = d.doctor_id AND a.discharged_at IS NULL\nGROUP BY d.doctor_id, d.full_name;',
  },
  {
    slug: 'university_db', name: 'University', domain: 'Academia',
    description: 'Students, courses, departments, and enrollments for relational division practice.',
    tables: ['uni_departments', 'courses', 'students', 'enrollments'],
    defaultQuery: 'SELECT s.name, c.title, e.semester, e.grade_points\nFROM students s\nJOIN enrollments e ON e.student_id = s.student_id\nJOIN courses c ON c.course_id = e.course_id\nORDER BY s.name, c.title;',
  },
  {
    slug: 'library_db', name: 'Library', domain: 'Library circulation',
    description: 'Books, authors, physical copies, and loans with many-to-many relationships.',
    tables: ['books', 'authors', 'book_authors', 'book_copies', 'loans'],
    defaultQuery: 'SELECT b.title, a.author_name, bc.shelf_loc\nFROM books b\nJOIN book_authors ba ON ba.isbn = b.isbn\nJOIN authors a ON a.author_id = ba.author_id\nJOIN book_copies bc ON bc.isbn = b.isbn\nORDER BY b.title, a.author_name;',
  },
  {
    slug: 'social_db', name: 'Social Graph', domain: 'Social network',
    description: 'A directed follow graph and posts for self-joins and pagination exercises.',
    tables: ['social_users', 'follows', 'posts'],
    defaultQuery: 'SELECT follower.handle AS follower, followee.handle AS followee\nFROM follows f\nJOIN social_users follower ON follower.user_id = f.follower_id\nJOIN social_users followee ON followee.user_id = f.followee_id\nORDER BY follower.handle, followee.handle;',
  },
  {
    slug: 'swiftbite_db', name: 'SwiftBite', domain: 'Food delivery',
    description: 'Restaurants, couriers, and delivery orders with a small state machine.',
    tables: ['restaurants', 'couriers', 'delivery_orders'],
    defaultQuery: 'SELECT o.order_id, r.name AS restaurant, c.name AS courier, o.status\nFROM delivery_orders o\nJOIN restaurants r ON r.rest_id = o.rest_id\nLEFT JOIN couriers c ON c.courier_id = o.courier_id\nORDER BY o.order_id;',
  },
];

export function getDataset(slug: string) {
  return datasets.find((dataset) => dataset.slug === slug);
}
