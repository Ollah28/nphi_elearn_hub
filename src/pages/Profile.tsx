import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useCourses } from '@/context/CourseContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { 
  User, 
  Mail, 
  Building, 
  Calendar, 
  Award, 
  BookOpen, 
  TrendingUp,
  CheckCircle,
  Clock
} from 'lucide-react';

const Profile: React.FC = () => {
  const { user } = useAuth();
  const { getCourseById } = useCourses();

  if (!user) return null;

  const completedCourseDetails = user.completedCourses
    .map(id => getCourseById(id))
    .filter(Boolean);

  const inProgressCourses = user.progress
    .filter(p => p.progress > 0 && p.progress < 100)
    .map(p => {
      const course = getCourseById(p.courseId);
      return course ? { ...course, progress: p.progress } : null;
    })
    .filter(Boolean);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="flex-1">
        {/* Profile Header */}
        <section className="gradient-hero text-primary-foreground py-12">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="w-24 h-24 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-4xl font-bold">
                {user.name.charAt(0)}
              </div>
              
              <div className="text-center md:text-left">
                <h1 className="text-2xl lg:text-3xl font-bold mb-2">{user.name}</h1>
                <p className="text-white/80 capitalize">{user.role} · {user.department}</p>
              </div>
              
              <div className="ml-auto hidden md:block">
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-center">
                  <Award className="w-10 h-10 mx-auto mb-2" />
                  <p className="text-3xl font-bold">{user.totalCpdPoints}</p>
                  <p className="text-sm text-white/70">Total CPD Points</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Grid */}
        <section className="container mx-auto px-4 -mt-6 relative z-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="stat-card">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Award className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{user.totalCpdPoints}</p>
                  <p className="text-sm text-muted-foreground">CPD Points</p>
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{user.completedCourses.length}</p>
                  <p className="text-sm text-muted-foreground">Completed</p>
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-warning" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{inProgressCourses.length}</p>
                  <p className="text-sm text-muted-foreground">In Progress</p>
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{user.certificates.length}</p>
                  <p className="text-sm text-muted-foreground">Certificates</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Profile Content */}
        <section className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* User Info */}
            <div className="lg:col-span-1">
              <div className="card-elevated p-6">
                <h2 className="text-lg font-semibold text-foreground mb-6">Account Information</h2>
                
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                      <User className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Full Name</p>
                      <p className="font-medium text-foreground">{user.name}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                      <Mail className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Email</p>
                      <p className="font-medium text-foreground">{user.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                      <Building className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Department</p>
                      <p className="font-medium text-foreground">{user.department}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                      <Calendar className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Member Since</p>
                      <p className="font-medium text-foreground">
                        {new Date(user.joinedAt).toLocaleDateString('en-US', {
                          month: 'long',
                          year: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Completed Courses */}
            <div className="lg:col-span-2">
              <div className="card-elevated">
                <div className="p-6 border-b border-border">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-semibold text-foreground">Completed Courses</h2>
                      <p className="text-sm text-muted-foreground">
                        Your achievements and earned CPD points
                      </p>
                    </div>
                    <Link to="/certificates" className="text-primary text-sm font-medium hover:underline">
                      View Certificates
                    </Link>
                  </div>
                </div>

                {completedCourseDetails.length === 0 ? (
                  <div className="p-8 text-center">
                    <BookOpen className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="font-medium text-foreground mb-2">No completed courses yet</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Start learning to earn your first certificate!
                    </p>
                    <Link to="/courses" className="btn-primary inline-block text-sm">
                      Browse Courses
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-border">
                    {completedCourseDetails.map(course => {
                      const cert = user.certificates.find(c => c.courseId === course!.id);
                      return (
                        <div key={course!.id} className="p-4 flex items-center gap-4 hover:bg-muted/50 transition-colors">
                          <img 
                            src={course!.thumbnail} 
                            alt={course!.title}
                            className="w-16 h-12 rounded-lg object-cover"
                          />
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium text-foreground truncate">{course!.title}</h3>
                            <p className="text-sm text-muted-foreground">
                              Completed {cert ? new Date(cert.completedAt).toLocaleDateString() : 'Recently'}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="badge badge-success">
                              <Award className="w-3 h-3 mr-1" />
                              {course!.cpdPoints} CPD
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* In Progress */}
              {inProgressCourses.length > 0 && (
                <div className="card-elevated mt-6">
                  <div className="p-6 border-b border-border">
                    <h2 className="text-lg font-semibold text-foreground">Currently Learning</h2>
                  </div>
                  <div className="divide-y divide-border">
                    {inProgressCourses.map(course => (
                      <Link 
                        key={course!.id} 
                        to={`/courses/${course!.id}`}
                        className="p-4 flex items-center gap-4 hover:bg-muted/50 transition-colors block"
                      >
                        <img 
                          src={course!.thumbnail} 
                          alt={course!.title}
                          className="w-16 h-12 rounded-lg object-cover"
                        />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-foreground truncate">{course!.title}</h3>
                          <div className="mt-2">
                            <div className="progress-bar h-1.5">
                              <div 
                                className="progress-bar-fill"
                                style={{ width: `${(course as any).progress}%` }}
                              />
                            </div>
                          </div>
                        </div>
                        <span className="text-sm font-medium text-primary">
                          {(course as any).progress}%
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Profile;
