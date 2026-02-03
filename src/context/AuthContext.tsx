import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, mockUsers, mockCredentials, UserProgress, Certificate } from '@/utils/mockData';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateUserProgress: (courseId: string, progress: Partial<UserProgress>) => void;
  completeCourse: (courseId: string, courseName: string, cpdPoints: number) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    const token = localStorage.getItem('auth_token');
    const userId = localStorage.getItem('user_id');
    
    if (token && userId) {
      const savedUser = mockUsers.find(u => u.id === userId);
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

  const login = async (username: string, password: string): Promise<boolean> => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const credential = mockCredentials.find(
      c => c.username === username && c.password === password
    );
    
    if (credential) {
      const foundUser = mockUsers.find(u => u.id === credential.userId);
      if (foundUser) {
        // Generate mock JWT token
        const token = btoa(JSON.stringify({ userId: foundUser.id, exp: Date.now() + 86400000 }));
        localStorage.setItem('auth_token', token);
        localStorage.setItem('user_id', foundUser.id);
        setUser(foundUser);
        return true;
      }
    }
    return false;
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_id');
    setUser(null);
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

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      isLoading,
      login,
      logout,
      updateUserProgress,
      completeCourse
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
