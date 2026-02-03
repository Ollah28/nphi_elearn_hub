import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Course, mockCourses } from '@/utils/mockData';

interface CourseContextType {
  courses: Course[];
  getCourseById: (id: string) => Course | undefined;
  addCourse: (course: Omit<Course, 'id'>) => void;
  updateCourse: (id: string, updates: Partial<Course>) => void;
  deleteCourse: (id: string) => void;
  searchCourses: (query: string) => Course[];
  filterByCategory: (category: string) => Course[];
  categories: string[];
}

const CourseContext = createContext<CourseContextType | undefined>(undefined);

export const CourseProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [courses, setCourses] = useState<Course[]>(mockCourses);

  const getCourseById = (id: string) => courses.find(c => c.id === id);

  const addCourse = (course: Omit<Course, 'id'>) => {
    const newCourse: Course = {
      ...course,
      id: `course-${Date.now()}`
    };
    setCourses(prev => [...prev, newCourse]);
  };

  const updateCourse = (id: string, updates: Partial<Course>) => {
    setCourses(prev => 
      prev.map(c => c.id === id ? { ...c, ...updates } : c)
    );
  };

  const deleteCourse = (id: string) => {
    setCourses(prev => prev.filter(c => c.id !== id));
  };

  const searchCourses = (query: string) => {
    const lowerQuery = query.toLowerCase();
    return courses.filter(c => 
      c.title.toLowerCase().includes(lowerQuery) ||
      c.description.toLowerCase().includes(lowerQuery) ||
      c.category.toLowerCase().includes(lowerQuery)
    );
  };

  const filterByCategory = (category: string) => {
    if (category === 'All') return courses;
    return courses.filter(c => c.category === category);
  };

  const categories = ['All', ...new Set(courses.map(c => c.category))];

  return (
    <CourseContext.Provider value={{
      courses,
      getCourseById,
      addCourse,
      updateCourse,
      deleteCourse,
      searchCourses,
      filterByCategory,
      categories
    }}>
      {children}
    </CourseContext.Provider>
  );
};

export const useCourses = () => {
  const context = useContext(CourseContext);
  if (context === undefined) {
    throw new Error('useCourses must be used within a CourseProvider');
  }
  return context;
};
