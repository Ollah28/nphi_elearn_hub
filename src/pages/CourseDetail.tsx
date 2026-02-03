import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useCourses } from '@/context/CourseContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { 
  ChevronLeft, 
  Play, 
  FileText, 
  HelpCircle, 
  CheckCircle, 
  Circle,
  Clock,
  Award,
  Users,
  Star,
  ChevronDown,
  ChevronUp,
  Download,
  ArrowRight
} from 'lucide-react';
import { Module, QuizQuestion } from '@/utils/mockData';

const CourseDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, updateUserProgress, completeCourse } = useAuth();
  const { getCourseById } = useCourses();
  
  const [activeModuleIndex, setActiveModuleIndex] = useState(0);
  const [expandedModules, setExpandedModules] = useState<string[]>([]);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [completedModules, setCompletedModules] = useState<string[]>([]);
  
  const videoRef = useRef<HTMLVideoElement>(null);

  const course = getCourseById(id || '');
  const userProgress = user?.progress.find(p => p.courseId === id);

  useEffect(() => {
    if (userProgress) {
      setActiveModuleIndex(userProgress.lastModuleIndex);
      // Load completed modules from progress
      const completed = course?.modules
        .slice(0, userProgress.lastModuleIndex)
        .map(m => m.id) || [];
      setCompletedModules(completed);
    }
  }, [userProgress, course]);

  useEffect(() => {
    // Auto-expand current module section
    if (course?.modules[activeModuleIndex]) {
      setExpandedModules([course.modules[activeModuleIndex].id]);
    }
  }, [activeModuleIndex, course]);

  if (!course) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-bold text-foreground mb-2">Course not found</h2>
            <Link to="/courses" className="text-primary hover:underline">
              Back to courses
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const currentModule = course.modules[activeModuleIndex];
  const totalModules = course.modules.length;
  const progress = Math.round((completedModules.length / totalModules) * 100);
  const isEnrolled = userProgress !== undefined || user?.completedCourses.includes(course.id);
  const isCourseComplete = user?.completedCourses.includes(course.id);

  const handleEnroll = () => {
    if (!user) return;
    updateUserProgress(course.id, {
      progress: 0,
      lastModuleIndex: 0,
      startedAt: new Date().toISOString()
    });
  };

  const markModuleComplete = (moduleId: string) => {
    if (!completedModules.includes(moduleId)) {
      const newCompleted = [...completedModules, moduleId];
      setCompletedModules(newCompleted);
      
      // Update progress
      const newProgress = Math.round((newCompleted.length / totalModules) * 100);
      updateUserProgress(course.id, {
        progress: newProgress,
        lastModuleIndex: activeModuleIndex
      });
    }
  };

  const handleModuleComplete = () => {
    markModuleComplete(currentModule.id);
    
    if (activeModuleIndex < totalModules - 1) {
      setActiveModuleIndex(activeModuleIndex + 1);
      setQuizAnswers({});
      setQuizSubmitted(false);
    }
  };

  const handleQuizSubmit = () => {
    if (!currentModule.questions) return;
    
    let correct = 0;
    currentModule.questions.forEach(q => {
      if (quizAnswers[q.id] === q.correctAnswer) {
        correct++;
      }
    });
    
    const score = Math.round((correct / currentModule.questions.length) * 100);
    setQuizScore(score);
    setQuizSubmitted(true);
    
    if (score >= 70) {
      markModuleComplete(currentModule.id);
    }
  };

  const handleCompleteCourse = () => {
    completeCourse(course.id, course.title, course.cpdPoints);
    navigate('/certificates');
  };

  const toggleModuleExpand = (moduleId: string) => {
    setExpandedModules(prev => 
      prev.includes(moduleId) 
        ? prev.filter(id => id !== moduleId)
        : [...prev, moduleId]
    );
  };

  const getModuleIcon = (type: Module['type']) => {
    switch (type) {
      case 'video': return Play;
      case 'pdf': return FileText;
      case 'quiz': return HelpCircle;
    }
  };

  const renderModuleContent = () => {
    switch (currentModule.type) {
      case 'video':
        return (
          <div className="space-y-4">
            <div className="relative aspect-video bg-black rounded-xl overflow-hidden">
              <video
                ref={videoRef}
                src={currentModule.content}
                controls
                className="w-full h-full"
                onEnded={() => markModuleComplete(currentModule.id)}
              />
            </div>
            <button
              onClick={handleModuleComplete}
              className="btn-primary flex items-center gap-2"
            >
              Mark as Complete & Continue
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        );
      
      case 'pdf':
        return (
          <div className="space-y-4">
            <div className="bg-muted rounded-xl p-8 text-center">
              <FileText className="w-16 h-16 mx-auto mb-4 text-primary" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {currentModule.title}
              </h3>
              <p className="text-muted-foreground mb-6">
                Review this document to continue with the course.
              </p>
              <div className="flex justify-center gap-4">
                <a
                  href={currentModule.content}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary inline-flex items-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  View Document
                </a>
                <a
                  href={currentModule.content}
                  download
                  className="btn-secondary inline-flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download
                </a>
              </div>
            </div>
            <button
              onClick={handleModuleComplete}
              className="btn-primary flex items-center gap-2"
            >
              Mark as Complete & Continue
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        );
      
      case 'quiz':
        return (
          <div className="space-y-6">
            <div className="bg-card rounded-xl border border-border p-6">
              <h3 className="text-xl font-semibold text-foreground mb-6">
                {currentModule.title}
              </h3>
              
              {currentModule.questions?.map((question, qIndex) => (
                <div key={question.id} className="mb-6 last:mb-0">
                  <p className="font-medium text-foreground mb-3">
                    {qIndex + 1}. {question.question}
                  </p>
                  <div className="space-y-2">
                    {question.options.map((option, oIndex) => {
                      const isSelected = quizAnswers[question.id] === oIndex;
                      const isCorrect = question.correctAnswer === oIndex;
                      const showResult = quizSubmitted;
                      
                      let bgColor = 'bg-muted hover:bg-muted/80';
                      if (showResult && isSelected && isCorrect) {
                        bgColor = 'bg-success/20 border-success';
                      } else if (showResult && isSelected && !isCorrect) {
                        bgColor = 'bg-destructive/20 border-destructive';
                      } else if (showResult && isCorrect) {
                        bgColor = 'bg-success/10 border-success/50';
                      } else if (isSelected) {
                        bgColor = 'bg-primary/10 border-primary';
                      }
                      
                      return (
                        <button
                          key={oIndex}
                          onClick={() => !quizSubmitted && setQuizAnswers({...quizAnswers, [question.id]: oIndex})}
                          disabled={quizSubmitted}
                          className={`w-full text-left p-4 rounded-lg border transition-all ${bgColor} ${
                            isSelected ? 'border-2' : 'border-border'
                          }`}
                        >
                          <span className="flex items-center gap-3">
                            <span className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                              isSelected ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground'
                            }`}>
                              {isSelected && <CheckCircle className="w-4 h-4" />}
                            </span>
                            <span className="text-foreground">{option}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
              
              {quizSubmitted ? (
                <div className={`p-4 rounded-lg ${quizScore >= 70 ? 'bg-success/10' : 'bg-destructive/10'}`}>
                  <p className={`font-semibold ${quizScore >= 70 ? 'text-success' : 'text-destructive'}`}>
                    Your Score: {quizScore}%
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {quizScore >= 70 
                      ? 'Great job! You passed the assessment.' 
                      : 'You need at least 70% to pass. Please review and try again.'}
                  </p>
                </div>
              ) : (
                <button
                  onClick={handleQuizSubmit}
                  disabled={Object.keys(quizAnswers).length !== (currentModule.questions?.length || 0)}
                  className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Submit Answers
                </button>
              )}
            </div>
            
            {quizSubmitted && quizScore >= 70 && activeModuleIndex < totalModules - 1 && (
              <button
                onClick={handleModuleComplete}
                className="btn-primary flex items-center gap-2"
              >
                Continue to Next Module
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            
            {quizSubmitted && quizScore < 70 && (
              <button
                onClick={() => {
                  setQuizAnswers({});
                  setQuizSubmitted(false);
                }}
                className="btn-secondary"
              >
                Try Again
              </button>
            )}
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="flex-1">
        {/* Header */}
        <section className="bg-card border-b border-border py-6">
          <div className="container mx-auto px-4">
            <Link 
              to="/courses" 
              className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground mb-4"
            >
              <ChevronLeft className="w-4 h-4" />
              Back to Courses
            </Link>
            
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="badge badge-primary">{course.category}</span>
                  <span className={`badge ${
                    course.level === 'Beginner' ? 'badge-success' :
                    course.level === 'Intermediate' ? 'badge-warning' : 'badge-primary'
                  }`}>
                    {course.level}
                  </span>
                </div>
                
                <h1 className="text-2xl lg:text-3xl font-bold text-foreground mb-3">
                  {course.title}
                </h1>
                
                <p className="text-muted-foreground mb-4">{course.description}</p>
                
                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {course.duration}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {course.enrolledCount.toLocaleString()} enrolled
                  </span>
                  <span className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-warning fill-warning" />
                    {course.rating}
                  </span>
                  <span className="flex items-center gap-1">
                    <Award className="w-4 h-4 text-primary" />
                    {course.cpdPoints} CPD Points
                  </span>
                </div>
              </div>
              
              {!isEnrolled && (
                <button onClick={handleEnroll} className="btn-primary lg:w-auto">
                  Enroll Now - Earn {course.cpdPoints} CPD
                </button>
              )}
              
              {isEnrolled && !isCourseComplete && completedModules.length === totalModules && (
                <button onClick={handleCompleteCourse} className="btn-primary gradient-success lg:w-auto flex items-center gap-2">
                  <Award className="w-5 h-5" />
                  Complete & Get Certificate
                </button>
              )}
            </div>
            
            {isEnrolled && (
              <div className="mt-6">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Course Progress</span>
                  <span className="font-medium text-primary">{progress}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Course Content */}
        <section className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2">
              {isEnrolled ? (
                <>
                  <h2 className="text-xl font-bold text-foreground mb-4">
                    {currentModule.title}
                  </h2>
                  {renderModuleContent()}
                </>
              ) : (
                <div className="card-elevated p-8 text-center">
                  <div className="w-20 h-20 mx-auto mb-6 rounded-full gradient-primary flex items-center justify-center">
                    <Play className="w-10 h-10 text-primary-foreground" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-2">
                    Ready to Start Learning?
                  </h3>
                  <p className="text-muted-foreground mb-6">
                    Enroll now to access all {totalModules} modules and earn {course.cpdPoints} CPD points upon completion.
                  </p>
                  <button onClick={handleEnroll} className="btn-primary">
                    Enroll in This Course
                  </button>
                </div>
              )}
            </div>

            {/* Sidebar - Module List */}
            <div className="lg:col-span-1">
              <div className="card-elevated sticky top-24">
                <div className="p-4 border-b border-border">
                  <h3 className="font-semibold text-foreground">Course Modules</h3>
                  <p className="text-sm text-muted-foreground">
                    {completedModules.length} of {totalModules} completed
                  </p>
                </div>
                
                <div className="divide-y divide-border max-h-96 overflow-y-auto">
                  {course.modules.map((module, index) => {
                    const Icon = getModuleIcon(module.type);
                    const isComplete = completedModules.includes(module.id);
                    const isCurrent = index === activeModuleIndex;
                    const isExpanded = expandedModules.includes(module.id);
                    
                    return (
                      <div key={module.id}>
                        <button
                          onClick={() => {
                            if (isEnrolled) {
                              setActiveModuleIndex(index);
                              setQuizAnswers({});
                              setQuizSubmitted(false);
                            }
                            toggleModuleExpand(module.id);
                          }}
                          className={`w-full p-4 text-left flex items-start gap-3 transition-colors ${
                            isCurrent ? 'bg-primary/5' : 'hover:bg-muted'
                          }`}
                        >
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                            isComplete 
                              ? 'bg-success text-success-foreground' 
                              : isCurrent 
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-muted text-muted-foreground'
                          }`}>
                            {isComplete ? (
                              <CheckCircle className="w-4 h-4" />
                            ) : (
                              <Icon className="w-4 h-4" />
                            )}
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <p className={`font-medium truncate ${
                              isCurrent ? 'text-primary' : 'text-foreground'
                            }`}>
                              {module.title}
                            </p>
                            <p className="text-xs text-muted-foreground capitalize">
                              {module.type}
                              {module.duration && ` · ${Math.round(module.duration / 60)} min`}
                            </p>
                          </div>
                          
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                          )}
                        </button>
                        
                        {isExpanded && (
                          <div className="px-4 pb-4 text-sm text-muted-foreground bg-muted/30">
                            {module.type === 'video' && 'Watch the video lesson to learn key concepts.'}
                            {module.type === 'pdf' && 'Review the document materials provided.'}
                            {module.type === 'quiz' && `Answer ${module.questions?.length || 0} questions to test your knowledge.`}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default CourseDetail;
