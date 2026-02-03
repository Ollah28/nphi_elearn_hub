export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
}

export interface Module {
  id: string;
  title: string;
  type: 'video' | 'pdf' | 'quiz';
  content: string; // URL for video/pdf, or quiz data
  duration?: number; // in seconds for videos
  questions?: QuizQuestion[];
  completed?: boolean;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  instructor: string;
  category: string;
  duration: string;
  modules: Module[];
  cpdPoints: number;
  enrolledCount: number;
  rating: number;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface UserProgress {
  courseId: string;
  progress: number;
  lastModuleIndex: number;
  lastVideoTime?: number;
  startedAt: string;
  completedAt?: string;
  quizScores: Record<string, number>;
}

export interface Certificate {
  id: string;
  courseId: string;
  courseName: string;
  completedAt: string;
  cpdPoints: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'learner' | 'admin' | 'manager';
  avatar?: string;
  department?: string;
  joinedAt: string;
  totalCpdPoints: number;
  completedCourses: string[];
  certificates: Certificate[];
  progress: UserProgress[];
}

export const mockCourses: Course[] = [
  {
    id: 'course-1',
    title: 'Public Health Fundamentals',
    description: 'Learn the core principles of public health including epidemiology, health promotion, and disease prevention strategies for community health improvement.',
    thumbnail: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=400&h=250&fit=crop',
    instructor: 'Dr. Sarah Mitchell',
    category: 'Public Health',
    duration: '4 hours',
    cpdPoints: 15,
    enrolledCount: 1245,
    rating: 4.8,
    level: 'Beginner',
    modules: [
      {
        id: 'mod-1-1',
        title: 'Introduction to Public Health',
        type: 'video',
        content: 'https://www.w3schools.com/html/mov_bbb.mp4',
        duration: 600,
        completed: false
      },
      {
        id: 'mod-1-2',
        title: 'Epidemiology Basics',
        type: 'pdf',
        content: 'https://www.w3.org/WAI/WCAG21/Techniques/pdf/img/table-word.jpg',
        completed: false
      },
      {
        id: 'mod-1-3',
        title: 'Health Promotion Strategies',
        type: 'video',
        content: 'https://www.w3schools.com/html/mov_bbb.mp4',
        duration: 900,
        completed: false
      },
      {
        id: 'mod-1-4',
        title: 'Knowledge Check',
        type: 'quiz',
        content: 'quiz',
        questions: [
          {
            id: 'q1',
            question: 'What is the primary goal of public health?',
            options: ['Treat individual patients', 'Prevent disease and promote health in populations', 'Conduct research only', 'Manage hospitals'],
            correctAnswer: 1
          },
          {
            id: 'q2',
            question: 'Epidemiology is best described as:',
            options: ['Study of skin diseases', 'Study of disease distribution and determinants', 'Study of medications', 'Study of surgical procedures'],
            correctAnswer: 1
          },
          {
            id: 'q3',
            question: 'Which is a primary prevention strategy?',
            options: ['Treating an existing disease', 'Vaccination programs', 'Rehabilitation services', 'Palliative care'],
            correctAnswer: 1
          }
        ],
        completed: false
      }
    ]
  },
  {
    id: 'course-2',
    title: 'Infection Control & Prevention',
    description: 'Master essential infection control practices, including hand hygiene, PPE usage, and sterilization techniques for healthcare settings.',
    thumbnail: 'https://images.unsplash.com/photo-1584036561566-baf8f5f1b144?w=400&h=250&fit=crop',
    instructor: 'Dr. James Chen',
    category: 'Clinical Skills',
    duration: '3 hours',
    cpdPoints: 12,
    enrolledCount: 2341,
    rating: 4.9,
    level: 'Intermediate',
    modules: [
      {
        id: 'mod-2-1',
        title: 'Hand Hygiene Fundamentals',
        type: 'video',
        content: 'https://www.w3schools.com/html/mov_bbb.mp4',
        duration: 480,
        completed: false
      },
      {
        id: 'mod-2-2',
        title: 'PPE Guidelines',
        type: 'pdf',
        content: 'https://www.w3.org/WAI/WCAG21/Techniques/pdf/img/table-word.jpg',
        completed: false
      },
      {
        id: 'mod-2-3',
        title: 'Sterilization Techniques',
        type: 'video',
        content: 'https://www.w3schools.com/html/mov_bbb.mp4',
        duration: 720,
        completed: false
      },
      {
        id: 'mod-2-4',
        title: 'Assessment',
        type: 'quiz',
        content: 'quiz',
        questions: [
          {
            id: 'q1',
            question: 'How long should hand washing with soap take?',
            options: ['5 seconds', '20 seconds', '1 minute', '5 minutes'],
            correctAnswer: 1
          },
          {
            id: 'q2',
            question: 'Which PPE should be removed first?',
            options: ['Mask', 'Gloves', 'Gown', 'Eye protection'],
            correctAnswer: 1
          }
        ],
        completed: false
      }
    ]
  },
  {
    id: 'course-3',
    title: 'Mental Health First Aid',
    description: 'Learn to identify, understand, and respond to signs of mental health issues and substance use disorders in the community.',
    thumbnail: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?w=400&h=250&fit=crop',
    instructor: 'Dr. Emily Watson',
    category: 'Mental Health',
    duration: '5 hours',
    cpdPoints: 20,
    enrolledCount: 1876,
    rating: 4.7,
    level: 'Beginner',
    modules: [
      {
        id: 'mod-3-1',
        title: 'Understanding Mental Health',
        type: 'video',
        content: 'https://www.w3schools.com/html/mov_bbb.mp4',
        duration: 900,
        completed: false
      },
      {
        id: 'mod-3-2',
        title: 'Crisis Intervention',
        type: 'video',
        content: 'https://www.w3schools.com/html/mov_bbb.mp4',
        duration: 1200,
        completed: false
      },
      {
        id: 'mod-3-3',
        title: 'Resource Guide',
        type: 'pdf',
        content: 'https://www.w3.org/WAI/WCAG21/Techniques/pdf/img/table-word.jpg',
        completed: false
      },
      {
        id: 'mod-3-4',
        title: 'Final Assessment',
        type: 'quiz',
        content: 'quiz',
        questions: [
          {
            id: 'q1',
            question: 'What is the ALGEE action plan?',
            options: ['A medication protocol', 'Mental Health First Aid action plan', 'Emergency evacuation plan', 'Nutrition guide'],
            correctAnswer: 1
          }
        ],
        completed: false
      }
    ]
  },
  {
    id: 'course-4',
    title: 'Patient Safety & Quality Care',
    description: 'Comprehensive training on patient safety principles, quality improvement methods, and error prevention in healthcare delivery.',
    thumbnail: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=400&h=250&fit=crop',
    instructor: 'Dr. Michael Brown',
    category: 'Patient Care',
    duration: '4 hours',
    cpdPoints: 16,
    enrolledCount: 1523,
    rating: 4.6,
    level: 'Intermediate',
    modules: [
      {
        id: 'mod-4-1',
        title: 'Introduction to Patient Safety',
        type: 'video',
        content: 'https://www.w3schools.com/html/mov_bbb.mp4',
        duration: 720,
        completed: false
      },
      {
        id: 'mod-4-2',
        title: 'Error Prevention Strategies',
        type: 'pdf',
        content: 'https://www.w3.org/WAI/WCAG21/Techniques/pdf/img/table-word.jpg',
        completed: false
      },
      {
        id: 'mod-4-3',
        title: 'Quality Improvement Methods',
        type: 'video',
        content: 'https://www.w3schools.com/html/mov_bbb.mp4',
        duration: 840,
        completed: false
      }
    ]
  },
  {
    id: 'course-5',
    title: 'Health Data Management',
    description: 'Learn best practices for managing patient health records, data privacy, and using health information systems effectively.',
    thumbnail: 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=400&h=250&fit=crop',
    instructor: 'Dr. Lisa Park',
    category: 'Health Informatics',
    duration: '3.5 hours',
    cpdPoints: 14,
    enrolledCount: 987,
    rating: 4.5,
    level: 'Advanced',
    modules: [
      {
        id: 'mod-5-1',
        title: 'Health Records Management',
        type: 'video',
        content: 'https://www.w3schools.com/html/mov_bbb.mp4',
        duration: 600,
        completed: false
      },
      {
        id: 'mod-5-2',
        title: 'Data Privacy & Security',
        type: 'pdf',
        content: 'https://www.w3.org/WAI/WCAG21/Techniques/pdf/img/table-word.jpg',
        completed: false
      },
      {
        id: 'mod-5-3',
        title: 'Health Information Systems',
        type: 'video',
        content: 'https://www.w3schools.com/html/mov_bbb.mp4',
        duration: 720,
        completed: false
      }
    ]
  },
  {
    id: 'course-6',
    title: 'Community Health Nursing',
    description: 'Explore community-based healthcare delivery, home visits, and population health management strategies.',
    thumbnail: 'https://images.unsplash.com/photo-1612277795421-9bc7706a4a34?w=400&h=250&fit=crop',
    instructor: 'Dr. Anna Rodriguez',
    category: 'Nursing',
    duration: '6 hours',
    cpdPoints: 24,
    enrolledCount: 1432,
    rating: 4.8,
    level: 'Intermediate',
    modules: [
      {
        id: 'mod-6-1',
        title: 'Community Assessment',
        type: 'video',
        content: 'https://www.w3schools.com/html/mov_bbb.mp4',
        duration: 900,
        completed: false
      },
      {
        id: 'mod-6-2',
        title: 'Home Visit Protocols',
        type: 'pdf',
        content: 'https://www.w3.org/WAI/WCAG21/Techniques/pdf/img/table-word.jpg',
        completed: false
      },
      {
        id: 'mod-6-3',
        title: 'Population Health Management',
        type: 'video',
        content: 'https://www.w3schools.com/html/mov_bbb.mp4',
        duration: 1080,
        completed: false
      }
    ]
  }
];

export const mockUsers: User[] = [
  {
    id: 'user-1',
    name: 'John Doe',
    email: 'john.doe@healthorg.com',
    role: 'learner',
    department: 'Nursing',
    joinedAt: '2024-01-15',
    totalCpdPoints: 47,
    completedCourses: ['course-1', 'course-2'],
    certificates: [
      {
        id: 'cert-1',
        courseId: 'course-1',
        courseName: 'Public Health Fundamentals',
        completedAt: '2024-06-15',
        cpdPoints: 15
      },
      {
        id: 'cert-2',
        courseId: 'course-2',
        courseName: 'Infection Control & Prevention',
        completedAt: '2024-08-20',
        cpdPoints: 12
      }
    ],
    progress: [
      {
        courseId: 'course-3',
        progress: 50,
        lastModuleIndex: 1,
        startedAt: '2024-12-01',
        quizScores: {}
      },
      {
        courseId: 'course-4',
        progress: 25,
        lastModuleIndex: 0,
        startedAt: '2024-12-10',
        quizScores: {}
      }
    ]
  },
  {
    id: 'admin-1',
    name: 'Admin User',
    email: 'admin@healthorg.com',
    role: 'admin',
    department: 'Administration',
    joinedAt: '2023-01-01',
    totalCpdPoints: 0,
    completedCourses: [],
    certificates: [],
    progress: []
  },
  {
    id: 'manager-1',
    name: 'Manager User',
    email: 'manager@healthorg.com',
    role: 'manager',
    department: 'Training',
    joinedAt: '2023-06-01',
    totalCpdPoints: 0,
    completedCourses: [],
    certificates: [],
    progress: []
  }
];

export const mockCredentials = [
  { username: 'user', password: 'pass', userId: 'user-1' },
  { username: 'admin', password: 'admin', userId: 'admin-1' },
  { username: 'manager', password: 'manager', userId: 'manager-1' }
];

export const mockReportData = {
  enrollmentByMonth: [
    { month: 'Jan', enrollments: 120 },
    { month: 'Feb', enrollments: 145 },
    { month: 'Mar', enrollments: 180 },
    { month: 'Apr', enrollments: 210 },
    { month: 'May', enrollments: 195 },
    { month: 'Jun', enrollments: 230 },
  ],
  completionRates: [
    { course: 'Public Health', rate: 85 },
    { course: 'Infection Control', rate: 78 },
    { course: 'Mental Health', rate: 72 },
    { course: 'Patient Safety', rate: 68 },
    { course: 'Data Management', rate: 65 },
  ],
  categoryDistribution: [
    { category: 'Public Health', value: 30 },
    { category: 'Clinical Skills', value: 25 },
    { category: 'Mental Health', value: 20 },
    { category: 'Patient Care', value: 15 },
    { category: 'Health Informatics', value: 10 },
  ],
  userStats: {
    totalUsers: 3456,
    activeUsers: 2890,
    coursesCompleted: 8923,
    averageCpdPoints: 32
  }
};
