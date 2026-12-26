import type { LessonContent } from './lessonTypes';

export const module07Content: Record<string, LessonContent> = {
  'm07-l01': {
    provenance: 'INTERACTIVE LESSON',
    intro: 'Update anomalies happen when one fact is stored in several places. Functional dependencies help you decide where each fact belongs.',
    estimatedMinutes: 8,
    sections: [
      {
        heading: 'Start with one fact',
        paragraphs: ['A functional dependency describes what determines what. For example, CustomerID → City means that one customer has one city.'],
        code: 'Customers(customer_id, full_name, city)\nOrders(order_id, customer_id, order_date)',
      },
      {
        heading: 'Why repetition causes trouble',
        bullets: [
          'Update anomaly: changing a customer city in one order does not update the other orders.',
          'Insertion anomaly: a customer cannot be recorded until an order exists.',
          'Deletion anomaly: deleting the last order can erase the customer details.',
        ],
      },
    ],
    visual: {
      title: 'The update-anomaly chain',
      steps: [
        { label: 'Repeat', detail: 'Customer city is repeated in every order row.' },
        { label: 'Update', detail: 'One row changes while the others keep the old value.' },
        { label: 'Risk', detail: 'The database now contains conflicting facts.' },
      ],
    },
    example: {
      title: 'Find the update anomaly',
      scenario: 'A customer lives in Delhi, but three order rows still show Mumbai.',
      steps: [
        'Store the customer city once in Customers.',
        'Store only customer_id in Orders and use it to reference the customer.',
        'Update the Customers row once and let every order use the new city.',
      ],
      answer: 'Separating customer data from order data prevents conflicting city values.',
    },
    quiz: {
      question: 'Which change best removes an update anomaly?',
      options: [
        'Store the city in every order row.',
        'Store the city once in Customers and reference CustomerID from Orders.',
        'Add a second city column to Orders.',
        'Delete all orders for a customer.',
      ],
      correctIndex: 1,
      explanation: 'A single authoritative row for the city gives every order one consistent value to reference.',
    },
    takeaways: ['One fact should have one authoritative home.', 'Foreign keys connect related facts without repeating them.', 'Normalization reduces update, insertion, and deletion anomalies.'],
  },

  'm07-l02': {
    provenance: 'INTERACTIVE LESSON',
    intro: 'Attribute closure tells you everything that a set of attributes determines. It is the foundation for finding candidate keys and comparing FD sets.',
    estimatedMinutes: 10,
    sections: [
      {
        heading: "Armstrong's axioms",
        paragraphs: ['Reflexivity, augmentation, and transitivity let you derive new functional dependencies systematically instead of guessing.'],
        bullets: ['Reflexivity: if Y ⊆ X, then X → Y.', 'Augmentation: if X → Y, then XZ → YZ.', 'Transitivity: if X → Y and Y → Z, then X → Z.'],
      },
      {
        heading: 'Compute closure, then test keys',
        paragraphs: ['Start with X and repeatedly add attributes on the right side of an FD whose left side is already known.'],
        code: 'R(A, B, C, D)\nA → B\nB → C\nC → D',
      },
    ],
    visual: {
      title: 'The closure loop',
      steps: [
        { label: 'Start', detail: 'Begin with the attributes in X.' },
        { label: 'Expand', detail: 'Add every attribute determined by the current set.' },
        { label: 'Test', detail: 'X is a superkey when its closure contains every attribute.' },
      ],
    },
    example: {
      title: 'Compute A⁺',
      scenario: 'Use R(A, B, C, D) with A → B, B → C, and C → D.',
      steps: [
        'Start with closure(A) = {A}.',
        'A → B adds B, giving {A, B}.',
        'B → C adds C, giving {A, B, C}.',
        'C → D adds D, giving {A, B, C, D}.',
      ],
      answer: 'A⁺ = ABCD. Since A is not on any right side and determines every attribute, A is a candidate key.',
    },
    quiz: {
      question: 'Given A → B and B → C, what is the closure of A?',
      options: ['{A}', '{A, B}', '{A, B, C}', '{A, B, C, D}'],
      correctIndex: 2,
      explanation: 'Start with A, add B using A → B, then add C using B → C. No rule determines D.',
    },
    takeaways: ['Closure is computed by repeatedly applying FDs.', 'A superkey determines every attribute in the relation.', 'Two FD sets are equivalent when they imply the same dependencies.'],
  },

  'm07-l03': {
    provenance: 'INTERACTIVE LESSON',
    intro: 'A canonical cover is a simplified equivalent set of FDs: single-attribute right sides, no redundant rules, and no extraneous attributes.',
    estimatedMinutes: 9,
    sections: [
      {
        heading: 'What makes a cover canonical?',
        paragraphs: ['Simplify the right side, test each left-side attribute, and remove rules that add nothing new.'],
      },
      {
        heading: 'A small example',
        paragraphs: ['The original set contains A → B, AB → C, and A → C.'],
        code: 'A → B\nAB → C\nA → C',
      },
    ],
    visual: {
      title: 'Simplify without changing meaning',
      steps: [
        { label: 'Split', detail: 'Make each right side a single attribute.' },
        { label: 'Test', detail: 'Check whether a left-side attribute is unnecessary.' },
        { label: 'Remove', detail: 'Delete redundant rules and duplicates.' },
      ],
    },
    example: {
      title: 'Remove an extraneous attribute',
      scenario: 'The set contains A → B, AB → C, and A → C.',
      steps: [
        'A → C already determines C.',
        'Therefore B is extraneous in AB → C; replace it with A → C.',
        'The new A → C duplicates the existing rule, so keep one copy.',
      ],
      answer: 'Canonical cover: A → B and A → C.',
    },
    quiz: {
      question: 'In AB → C, when A → C also holds, which attribute is extraneous?',
      options: ['A', 'B', 'C', 'None'],
      correctIndex: 1,
      explanation: 'A alone already determines C, so B is unnecessary on the left side of AB → C.',
    },
    takeaways: ['A canonical cover preserves the original FD meaning.', 'Extraneous attributes are removed from the left side.', 'Redundant FDs and duplicates are removed after simplification.'],
  },

  'm07-l04': {
    provenance: 'INTERACTIVE LESSON',
    intro: 'Normal forms form a ladder: remove repeating values, partial dependencies, transitive dependencies, and finally every non-superkey determinant.',
    estimatedMinutes: 11,
    sections: [
      {
        heading: 'The normal-form ladder',
        bullets: [
          '1NF: attribute values are atomic.',
          '2NF: no non-prime attribute depends on only part of a candidate key.',
          '3NF: no non-prime attribute has a transitive dependency on a candidate key.',
          'BCNF: every non-trivial determinant is a superkey.',
        ],
      },
      {
        heading: 'A partial dependency in practice',
        paragraphs: ['In Enrollments(StudentID, CourseID, Instructor, Grade), the key is StudentID + CourseID. CourseID → Instructor depends on only part of that key.'],
        code: 'StudentID, CourseID → Grade\nCourseID → Instructor',
      },
    ],
    visual: {
      title: 'From repeated values to clean dependencies',
      steps: [
        { label: '1NF', detail: 'Make every value atomic.' },
        { label: '2NF', detail: 'Remove partial-key dependencies.' },
        { label: '3NF', detail: 'Remove non-prime transitive dependencies.' },
        { label: 'BCNF', detail: 'Make every determinant a superkey.' },
      ],
    },
    example: {
      title: 'Fix the enrollment schema',
      scenario: 'A student can enroll in many courses, and each course has one instructor.',
      steps: [
        'Keep atomic values: one grade per student–course pair.',
        'Move CourseID → Instructor into Courses(CourseID, Instructor).',
        'Keep Enrollments(StudentID, CourseID, Grade).',
      ],
      answer: 'The partial dependency is removed; each fact has a clear home.',
    },
    quiz: {
      question: 'Which FD causes the partial dependency in the enrollment example?',
      options: ['StudentID, CourseID → Grade', 'CourseID → Instructor', 'StudentID → CourseID', 'Grade → StudentID'],
      correctIndex: 1,
      explanation: 'CourseID is only part of the enrollment key, but it determines Instructor, a non-prime attribute.',
    },
    takeaways: ['Normal forms address different kinds of redundancy.', 'A candidate key can contain several attributes.', 'BCNF is stricter than 3NF.'],
  },

  'm07-l05': {
    provenance: 'INTERACTIVE LESSON',
    intro: 'A lossless join reconstructs the original rows without inventing or losing tuples. Dependency preservation lets original FDs be checked using the decomposed relations.',
    estimatedMinutes: 10,
    sections: [
      {
        heading: 'Two different quality checks',
        paragraphs: ['Lossless join protects the data rows. Dependency preservation protects the rules. A decomposition can have one without the other.'],
      },
      {
        heading: 'A binary decomposition test',
        paragraphs: ['For a binary decomposition, the shared attributes must form a superkey for at least one component for the join to be lossless.'],
        code: 'R(A, B, C)\nA → B, B → C\nR1(A, B), R2(B, C)',
      },
    ],
    visual: {
      title: 'Test the decomposition',
      steps: [
        { label: 'Project', detail: 'Split the original relation into components.' },
        { label: 'Connect', detail: 'Find the attributes shared by the components.' },
        { label: 'Verify', detail: 'Check the shared key and the original FDs.' },
      ],
    },
    example: {
      title: 'Join without inventing rows',
      scenario: 'R1 contains (A1, B1) and R2 contains (B1, C1).',
      steps: [
        'Join R1 and R2 on the shared attribute B.',
        'B determines C in R2, so the shared attribute identifies the R2 row.',
        'The join reconstructs (A1, B1, C1) without adding a spurious tuple.',
      ],
      answer: 'The decomposition is lossless; A → B and B → C are also preserved in R1 and R2.',
    },
    quiz: {
      question: 'For a binary decomposition, when is the join lossless?',
      options: [
        'The two relations have the same number of rows.',
        'The shared attributes form a superkey for at least one component.',
        'Every attribute appears in both relations.',
        'The relations have no foreign keys.',
      ],
      correctIndex: 1,
      explanation: 'A shared superkey prevents the join from multiplying or inventing tuples.',
    },
    takeaways: ['Lossless join and dependency preservation are separate goals.', 'The chase algorithm can test losslessness using FDs.', 'Check both properties before accepting a decomposition.'],
  },

  'm07-l06': {
    provenance: 'INTERACTIVE LESSON',
    intro: 'BCNF and 3NF make different trade-offs. BCNF is stricter, while 3NF synthesis guarantees a lossless, dependency-preserving design.',
    estimatedMinutes: 12,
    sections: [
      {
        heading: 'The trade-off',
        paragraphs: ['BCNF requires every non-trivial determinant to be a superkey. 3NF also allows a dependency when its right-side attributes are prime.'],
      },
      {
        heading: 'A relation that is 3NF but not BCNF',
        paragraphs: ['C → A violates BCNF because C does not determine all attributes. It is allowed in 3NF because A is prime: A belongs to candidate key AB.'],
        code: 'R(A, B, C)\nAB → C\nC → A\nCandidate keys: AB and BC',
      },
    ],
    visual: {
      title: 'Compare the design choices',
      steps: [
        { label: 'Find', detail: 'C → A violates BCNF.' },
        { label: 'Split', detail: 'BCNF creates R1(C,A) and R2(B,C).' },
        { label: 'Check', detail: 'The join is lossless, but AB → C is lost.' },
        { label: 'Choose', detail: 'Keeping R in 3NF preserves AB → C.' },
      ],
    },
    example: {
      title: 'See what BCNF decomposition loses',
      scenario: 'Decompose R(A,B,C) using C → A.',
      steps: [
        'Create R1(C, A), where C → A is preserved.',
        'Create R2(B, C); the join on C is lossless because C is a key of R1.',
        'The original AB → C is no longer preserved: A and B are separated, and no component implies it.',
      ],
      answer: 'BCNF gives a lossless decomposition but loses AB → C. Keeping R in 3NF preserves that dependency because A is prime.',
    },
    quiz: {
      question: 'Why is R(A,B,C) with AB → C and C → A allowed in 3NF?',
      options: ['C is a superkey.', 'A is prime because it belongs to candidate key AB.', 'All FDs are trivial.', 'BCNF and 3NF are identical.'],
      correctIndex: 1,
      explanation: 'The 3NF exception applies when the right-side attribute is prime. A belongs to candidate key AB.',
    },
    takeaways: ['BCNF requires superkey determinants.', '3NF permits dependencies whose right-side attributes are prime.', '3NF synthesis guarantees lossless join and dependency preservation.'],
  },

  'm07-l07': {
    provenance: 'INTERACTIVE LESSON',
    intro: 'Higher normal forms handle independent multi-valued facts and join dependencies. Denormalization is a deliberate performance choice, not a normalization goal.',
    estimatedMinutes: 10,
    sections: [
      {
        heading: '4NF and multivalued dependencies',
        paragraphs: ['A non-trivial MVD X ↠ Y is allowed in 4NF only when X is a superkey. Independent multi-valued facts should be separated.'],
        code: 'Course ↠ Teacher\nCourse ↠ Book',
        bullets: ['If each course has several teachers and several books, storing every teacher–book combination creates redundant combinations.'],
      },
      {
        heading: '5NF and denormalization',
        paragraphs: ['5NF removes redundancy caused by non-trivial join dependencies. Denormalization is a deliberate performance choice: for example, a read-heavy dashboard may store CustomerCity in Orders, but writes must keep both copies consistent.'],
      },
    ],
    visual: {
      title: 'From independent facts to controlled redundancy',
      steps: [
        { label: 'Separate', detail: 'Remove independent MVD redundancy for 4NF.' },
        { label: 'Check', detail: 'Address join-dependency redundancy for 5NF.' },
        { label: 'Measure', detail: 'Denormalize only for a demonstrated read need.' },
      ],
    },
    example: {
      title: 'Remove repeated teacher–book combinations',
      scenario: 'A course has teachers Alice and Bob and books DB1 and DB2.',
      steps: [
        'The combined table repeats every teacher with every book.',
        'Create CourseTeacher(Course, Teacher) and CourseBook(Course, Book).',
        'Each fact is stored once; queries can join the projections when needed.',
      ],
      answer: 'The decomposition removes the non-trivial MVD redundancy and supports 4NF.',
    },
    quiz: {
      question: 'Which condition must hold for a non-trivial MVD X ↠ Y in 4NF?',
      options: ['X must be a superkey.', 'Y must be a candidate key.', 'X and Y must be disjoint.', 'The relation must have no FDs.'],
      correctIndex: 0,
      explanation: 'In 4NF, every non-trivial multivalued dependency must have a superkey determinant.',
    },
    takeaways: ['4NF handles independent multi-valued facts.', '5NF addresses join-dependency redundancy.', 'Denormalize only for measured reads with write controls.'],
  },
};
