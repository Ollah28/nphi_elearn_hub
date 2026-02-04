import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, mockUsers, mockCredentials, UserProgress, Certificate } from '@/utils/mockData';

interface AuthContextType {
  user: User | null;
  users: User[];
  isAuthenticated: boolean;
  isLoading: boolean;
  isDarkMode: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; redirectPath: string }>;
  logout: () => void;
  register: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  updateUserProgress: (courseId: string, progress: Partial<UserProgress>) => void;
  completeCourse: (courseId: string, courseName: string, cpdPoints: number) => void;
  toggleDarkMode: () => void;
  addUser: (userData: Omit<User, 'id' | 'joinedAt' | 'certificates' | 'progress' | 'completedCourses' | 'totalCpdPoints'>) => void;
  updateUser: (userId: string, updates: Partial<User>) => void;
  deleteUser: (userId: string) => void;
  getUserById: (userId: string) => User | undefined;
  getAssignedLearners: (managerId: string) => User[];
  assignLearnerToManager: (learnerId: string, managerId: string) => void;
  assignCourseToLearner: (learnerId: string, courseId: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [isLoading, setIsLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    // Check for existing session
    const token = localStorage.getItem('auth_token');
    const userId = localStorage.getItem('user_id');
    const darkMode = localStorage.getItem('dark_mode') === 'true';
    
    setIsDarkMode(darkMode);
    if (darkMode) {
      document.documentElement.classList.add('dark');
    }
    
    if (token && userId) {
      const savedUser = users.find(u => u.id === userId);
      if (savedUser) {
        // Load any saved progress
        const savedProgress = localStorage.getItem(`progress_${userId}`);
        if (savedProgress) {
          savedUser.progress = JSON.parse(savedProgress);
        }
        const savedCerts = localStorage.getItem(`certificates_${userId}`);
        if (savedCerts) {
          savedUser.certificates = JSON.parse(savedCerts);
        }
        const savedCpd = localStorage.getItem(`cpd_${userId}`);
        if (savedCpd) {
          savedUser.totalCpdPoints = parseInt(savedCpd);
        }
        setUser(savedUser);
      }
    }
    setIsLoading(false);
  }, []);

  const getRedirectPath = (role: User['role']): string => {
    switch (role) {
      case 'admin':
        return '/admin-dashboard';
      case 'manager':
        return '/manager-dashboard';
      case 'learner':
      default:
        return '/learner-dashboard';
    }
  };

  const login = async (username: string, password: string): Promise<{ success: boolean; redirectPath: string }> => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const credential = mockCredentials.find(
      c => c.username === username && c.password === password
    );
    
    if (credential) {
      const foundUser = users.find(u => u.id === credential.userId);
      if (foundUser) {
        // Generate mock JWT token
        const token = btoa(JSON.stringify({ userId: foundUser.id, role: foundUser.role, exp: Date.now() + 86400000 }));
        localStorage.setItem('auth_token', token);
        localStorage.setItem('user_id', foundUser.id);
        localStorage.setItem('user_role', foundUser.role);
        setUser(foundUser);
        return { success: true, redirectPath: getRedirectPath(foundUser.role) };
      }
    }
    return { success: false, redirectPath: '/login' };
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_id');
    localStorage.removeItem('user_role');
    setUser(null);
  };

  const register = async (name: string, email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Check if email already exists
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      return { success: false, error: 'An account with this email already exists' };
    }
    
    const newUser: User = {
      id: `user-${Date.now()}`,
      name,
      email,
      role: 'learner',
      department: 'General',
      joinedAt: new Date().toISOString().split('T')[0],
      totalCpdPoints: 0,
      completedCourses: [],
      certificates: [],
      progress: []
    };
    
    const newCredential = {
      username: email.split('@')[0],
      password,
      userId: newUser.id
    };
    
    mockCredentials.push(newCredential);
    setUsers(prev => [...prev, newUser]);
    
    // Auto-login
    const token = btoa(JSON.stringify({ userId: newUser.id, role: newUser.role, exp: Date.now() + 86400000 }));
    localStorage.setItem('auth_token', token);
    localStorage.setItem('user_id', newUser.id);
    localStorage.setItem('user_role', newUser.role);
    setUser(newUser);
    
    return { success: true };
  };

  const toggleDarkMode = () => {
    setIsDarkMode(prev => {
      const newValue = !prev;
      localStorage.setItem('dark_mode', String(newValue));
      if (newValue) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return newValue;
    });
  };

  const updateUserProgress = (courseId: string, progressUpdate: Partial<UserProgress>) => {
    if (!user) return;

    const existingProgressIndex = user.progress.findIndex(p => p.courseId === courseId);
    let newProgress: UserProgress[];

    if (existingProgressIndex >= 0) {
      newProgress = [...user.progress];
      newProgress[existingProgressIndex] = {
        ...newProgress[existingProgressIndex],
        ...progressUpdate
      };
    } else {
      newProgress = [
        ...user.progress,
        {
          courseId,
          progress: 0,
          lastModuleIndex: 0,
          startedAt: new Date().toISOString(),
          quizScores: {},
          ...progressUpdate
        }
      ];
    }

    const updatedUser = { ...user, progress: newProgress };
    setUser(updatedUser);
    localStorage.setItem(`progress_${user.id}`, JSON.stringify(newProgress));
  };

  const completeCourse = (courseId: string, courseName: string, cpdPoints: number) => {
    if (!user) return;

    // Add certificate
    const newCert: Certificate = {
      id: `cert-${Date.now()}`,
      courseId,
      courseName,
      completedAt: new Date().toISOString(),
      cpdPoints
    };

    const updatedCerts = [...user.certificates, newCert];
    const updatedCpd = user.totalCpdPoints + cpdPoints;
    const updatedCompleted = [...user.completedCourses, courseId];

    // Update progress to 100%
    const updatedProgress = user.progress.map(p => 
      p.courseId === courseId 
        ? { ...p, progress: 100, completedAt: new Date().toISOString() }
        : p
    );

    const updatedUser = {
      ...user,
      certificates: updatedCerts,
      totalCpdPoints: updatedCpd,
      completedCourses: updatedCompleted,
      progress: updatedProgress
    };

    setUser(updatedUser);
    localStorage.setItem(`certificates_${user.id}`, JSON.stringify(updatedCerts));
    localStorage.setItem(`cpd_${user.id}`, updatedCpd.toString());
    localStorage.setItem(`progress_${user.id}`, JSON.stringify(updatedProgress));
  };

  const addUser = (userData: Omit<User, 'id' | 'joinedAt' | 'certificates' | 'progress' | 'completedCourses' | 'totalCpdPoints'>) => {
    const newUser: User = {
      ...userData,
      id: `user-${Date.now()}`,
      joinedAt: new Date().toISOString().split('T')[0],
      totalCpdPoints: 0,
      completedCourses: [],
      certificates: [],
      progress: []
    };
    setUsers(prev => [...prev, newUser]);
  };

  const updateUser = (userId: string, updates: Partial<User>) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, ...updates } : u));
    if (user?.id === userId) {
      setUser(prev => prev ? { ...prev, ...updates } : null);
    }
  };

  const deleteUser = (userId: string) => {
    setUsers(prev => prev.filter(u => u.id !== userId));
  };

  const getUserById = (userId: string) => {
    return users.find(u => u.id === userId);
  };

  const getAssignedLearners = (managerId: string) => {
    const manager = users.find(u => u.id === managerId);
    if (!manager?.assignedLearners) return [];
    return users.filter(u => manager.assignedLearners?.includes(u.id));
  };

  const assignLearnerToManager = (learnerId: string, managerId: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id === managerId && u.role === 'manager') {
        const currentLearners = u.assignedLearners || [];
        if (!currentLearners.includes(learnerId)) {
          return { ...u, assignedLearners: [...currentLearners, learnerId] };
        }
      }
      if (u.id === learnerId && u.role === 'learner') {
        return { ...u, assignedManagerId: managerId };
      }
      return u;
    }));
  };

  const assignCourseToLearner = (learnerId: string, courseId: string) => {
    const learner = users.find(u => u.id === learnerId);
    if (!learner) return;
    
    const hasProgress = learner.progress.some(p => p.courseId === courseId);
    if (!hasProgress) {
      updateUser(learnerId, {
        progress: [...learner.progress, {
          courseId,
          progress: 0,
          lastModuleIndex: 0,
          startedAt: new Date().toISOString(),
          quizScores: {}
        }]
      });
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      users,
      isAuthenticated: !!user,
      isLoading,
      isDarkMode,
      login,
      logout,
      register,
      updateUserProgress,
      completeCourse,
      toggleDarkMode,
      addUser,
      updateUser,
      deleteUser,
      getUserById,
      getAssignedLearners,
      assignLearnerToManager,
      assignCourseToLearner
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
