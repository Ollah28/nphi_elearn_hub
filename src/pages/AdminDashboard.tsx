import React, { useState, useEffect } from 'react';
import { useCourses } from '@/context/CourseContext';
import { useAuth } from '@/context/AuthContext';
import { mockNotifications, mockReportData } from '@/utils/mockData';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  BookOpen,
  Video,
  FileText,
  HelpCircle,
  X,
  Save,
  Users,
  Award,
  Download,
  Bell,
  Shield,
  Database,
  TrendingUp,
  CheckCircle
} from 'lucide-react';
import { Course, Module } from '@/utils/mockData';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { toast } from '@/hooks/use-toast';

const AdminDashboard: React.FC = () => {
  const { courses, addCourse, deleteCourse, updateCourse } = useCourses();
  const { user, users } = useAuth();
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [dismissedNotifications, setDismissedNotifications] = useState<string[]>([]);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    instructor: '',
    duration: '',
    cpdPoints: 10,
    level: 'Beginner' as Course['level'],
    thumbnail: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=400&h=250&fit=crop'
  });

  const [modules, setModules] = useState<Omit<Module, 'id'>[]>([]);

  useEffect(() => {
    const hasSeenWelcome = localStorage.getItem(`welcome_shown_${user?.id}`);
    if (!hasSeenWelcome && user) {
      setShowWelcomeModal(true);
      localStorage.setItem(`welcome_shown_${user.id}`, 'true');
    }
  }, [user]);

  const notifications = mockNotifications
    .filter(n => n.targetRoles.includes('admin') && !dismissedNotifications.includes(n.id));

  const dismissNotification = (id: string) => {
    setDismissedNotifications(prev => [...prev, id]);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      category: '',
      instructor: '',
      duration: '',
      cpdPoints: 10,
      level: 'Beginner',
      thumbnail: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=400&h=250&fit=crop'
    });
    setModules([]);
    setEditingCourse(null);
  };

  const openModal = (course?: Course) => {
    if (course) {
      setEditingCourse(course);
      setFormData({
        title: course.title,
        description: course.description,
        category: course.category,
        instructor: course.instructor,
        duration: course.duration,
        cpdPoints: course.cpdPoints,
        level: course.level,
        thumbnail: course.thumbnail
      });
      setModules(course.modules.map(m => ({ ...m })));
    } else {
      resetForm();
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    resetForm();
  };

  const addModule = (type: Module['type']) => {
    const newModule: Omit<Module, 'id'> = {
      title: `New ${type.charAt(0).toUpperCase() + type.slice(1)} Module`,
      type,
      content: type === 'quiz' ? 'quiz' : '',
      completed: false,
      ...(type === 'video' ? { duration: 600 } : {}),
      ...(type === 'quiz' ? { questions: [] } : {})
    };
    setModules([...modules, newModule]);
  };

  const updateModule = (index: number, updates: Partial<Module>) => {
    setModules(modules.map((m, i) => i === index ? { ...m, ...updates } : m));
  };

  const removeModule = (index: number) => {
    setModules(modules.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const courseData = {
      ...formData,
      modules: modules.map((m, i) => ({ ...m, id: `mod-${Date.now()}-${i}` })) as Module[],
      enrolledCount: editingCourse?.enrolledCount || 0,
      rating: editingCourse?.rating || 4.5
    };

    if (editingCourse) {
      updateCourse(editingCourse.id, courseData);
      toast({
        title: "Course Updated",
        description: `${formData.title} has been updated.`,
      });
    } else {
      addCourse(courseData);
      toast({
        title: "Course Created",
        description: `${formData.title} has been added to the catalog.`,
      });
    }

    closeModal();
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      deleteCourse(id);
      toast({
        title: "Course Deleted",
        description: "The course has been removed.",
      });
    }
  };

  const handleBackupData = () => {
    const data = {
      courses,
      users,
      exportDate: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nphi-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast({
      title: "Backup Created",
      description: "System data has been exported.",
    });
  };

  // Aggregate stats
  const totalEnrollments = users.reduce((acc, u) => acc + u.progress.length + u.completedCourses.length, 0);
  const totalCompletions = users.reduce((acc, u) => acc + u.completedCourses.length, 0);
  const totalCpdAwarded = users.reduce((acc, u) => acc + u.totalCpdPoints, 0);

  const COLORS = ['hsl(var(--primary))', 'hsl(var(--success))', 'hsl(var(--warning))', 'hsl(var(--accent))', 'hsl(var(--destructive))'];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="flex-1">
        {/* Header */}
        <section className="gradient-hero text-primary-foreground py-8 lg:py-12">
          <div className="container mx-auto px-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl lg:text-3xl font-bold mb-2">Admin Dashboard</h1>
                <p className="text-white/80">Full system control and management</p>
                <span className="inline-block mt-2 px-3 py-1 bg-white/20 rounded-full text-sm font-medium backdrop-blur-sm">
                  <Shield className="w-4 h-4 inline mr-1" />
                  Administrator
                </span>
              </div>
              <div className="flex gap-3">
                <button 
                  onClick={handleBackupData}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm text-white font-medium rounded-lg hover:bg-white/30 transition-colors"
                >
                  <Database className="w-5 h-5" />
                  Backup Data
                </button>
                <button 
                  onClick={() => openModal()}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-white text-primary font-semibold rounded-xl hover:bg-white/90 transition-colors shadow-lg"
                >
                  <Plus className="w-5 h-5" />
                  Add Course
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Notifications */}
        {notifications.length > 0 && (
          <section className="container mx-auto px-4 mt-8">
            {notifications.map(notification => (
              <div 
                key={notification.id}
                className="mb-4 rounded-xl p-4 flex items-center gap-4 bg-destructive/5 border border-destructive/20"
              >
                <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 bg-destructive/10">
                  <Bell className="w-5 h-5 text-destructive" />
                </div>
                <p className="flex-1 text-foreground">{notification.message}</p>
                <button 
                  onClick={() => dismissNotification(notification.id)}
                  className="text-muted-foreground hover:text-foreground p-1"
                  aria-label="Dismiss notification"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </section>
        )}

        {/* Stats */}
        <section className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            <div className="stat-card">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{courses.length}</p>
                  <p className="text-sm text-muted-foreground">Courses</p>
                </div>
              </div>
            </div>
            <div className="stat-card">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
                  <Users className="w-6 h-6 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{users.length}</p>
                  <p className="text-sm text-muted-foreground">Users</p>
                </div>
              </div>
            </div>
            <div className="stat-card">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-warning" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{totalEnrollments}</p>
                  <p className="text-sm text-muted-foreground">Enrollments</p>
                </div>
              </div>
            </div>
            <div className="stat-card">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{totalCompletions}</p>
                  <p className="text-sm text-muted-foreground">Completions</p>
                </div>
              </div>
            </div>
            <div className="stat-card">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center">
                  <Award className="w-6 h-6 text-destructive" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{totalCpdAwarded}</p>
                  <p className="text-sm text-muted-foreground">CPD Awarded</p>
                </div>
              </div>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="card-elevated p-6">
              <h3 className="font-semibold text-foreground mb-4">Enrollment Trends</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={mockReportData.enrollmentByMonth}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Bar dataKey="enrollments" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="card-elevated p-6">
              <h3 className="font-semibold text-foreground mb-4">Category Distribution</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={mockReportData.categoryDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      fill="#8884d8"
                      paddingAngle={5}
                      dataKey="value"
                      label={({ category }) => category}
                    >
                      {mockReportData.categoryDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Course Table */}
          <div className="card-elevated overflow-hidden">
            <div className="p-6 border-b border-border">
              <h2 className="text-xl font-bold text-foreground">Course Management</h2>
              <p className="text-sm text-muted-foreground">Add, edit, or remove courses</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-foreground">Course</th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-foreground hidden md:table-cell">Category</th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-foreground hidden lg:table-cell">Instructor</th>
                    <th className="text-center px-6 py-4 text-sm font-semibold text-foreground">Modules</th>
                    <th className="text-center px-6 py-4 text-sm font-semibold text-foreground">CPD</th>
                    <th className="text-right px-6 py-4 text-sm font-semibold text-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {courses.map((course) => (
                    <tr key={course.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img 
                            src={course.thumbnail} 
                            alt={course.title}
                            className="w-12 h-9 rounded-lg object-cover"
                          />
                          <div>
                            <p className="font-medium text-foreground line-clamp-1">{course.title}</p>
                            <p className="text-sm text-muted-foreground">{course.duration}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 hidden md:table-cell">
                        <span className="badge badge-primary">{course.category}</span>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground hidden lg:table-cell">
                        {course.instructor}
                      </td>
                      <td className="px-6 py-4 text-center text-foreground">
                        {course.modules.length}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="badge badge-success">{course.cpdPoints}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openModal(course)}
                            className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                            aria-label="Edit course"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(course.id)}
                            className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                            aria-label="Delete course"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* Welcome Modal */}
      {showWelcomeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-card w-full max-w-md rounded-xl shadow-xl overflow-hidden animate-slide-up">
            <div className="p-6 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full gradient-primary flex items-center justify-center">
                <Shield className="w-8 h-8 text-primary-foreground" />
              </div>
              <h2 className="text-xl font-bold text-foreground mb-2">Welcome, Administrator!</h2>
              <p className="text-muted-foreground mb-6">
                As an Admin, you have full control over the platform. You can manage courses, users, view global reports, backup data, and configure system settings. Be careful with destructive actions!
              </p>
              <button 
                onClick={() => setShowWelcomeModal(false)}
                className="btn-primary w-full"
              >
                Let's Go
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Course Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-card w-full max-w-2xl max-h-[90vh] rounded-xl shadow-xl overflow-hidden animate-slide-up">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h2 className="text-xl font-bold text-foreground">
                {editingCourse ? 'Edit Course' : 'Add New Course'}
              </h2>
              <button 
                onClick={closeModal}
                className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="overflow-y-auto max-h-[calc(90vh-140px)]">
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Title</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({...formData, title: e.target.value})}
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Category</label>
                    <input
                      type="text"
                      value={formData.category}
                      onChange={(e) => setFormData({...formData, category: e.target.value})}
                      className="input-field"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="input-field min-h-[80px]"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Instructor</label>
                    <input
                      type="text"
                      value={formData.instructor}
                      onChange={(e) => setFormData({...formData, instructor: e.target.value})}
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Duration</label>
                    <input
                      type="text"
                      value={formData.duration}
                      onChange={(e) => setFormData({...formData, duration: e.target.value})}
                      className="input-field"
                      placeholder="e.g., 4 hours"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">CPD Points</label>
                    <input
                      type="number"
                      value={formData.cpdPoints}
                      onChange={(e) => setFormData({...formData, cpdPoints: parseInt(e.target.value)})}
                      className="input-field"
                      min={1}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Level</label>
                  <select
                    value={formData.level}
                    onChange={(e) => setFormData({...formData, level: e.target.value as Course['level']})}
                    className="input-field"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Thumbnail URL</label>
                  <input
                    type="url"
                    value={formData.thumbnail}
                    onChange={(e) => setFormData({...formData, thumbnail: e.target.value})}
                    className="input-field"
                  />
                </div>

                {/* Modules Section */}
                <div className="border-t border-border pt-4 mt-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-foreground">Modules</h3>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => addModule('video')} className="btn-secondary text-xs py-1 px-2 flex items-center gap-1">
                        <Video className="w-3 h-3" /> Video
                      </button>
                      <button type="button" onClick={() => addModule('pdf')} className="btn-secondary text-xs py-1 px-2 flex items-center gap-1">
                        <FileText className="w-3 h-3" /> PDF
                      </button>
                      <button type="button" onClick={() => addModule('quiz')} className="btn-secondary text-xs py-1 px-2 flex items-center gap-1">
                        <HelpCircle className="w-3 h-3" /> Quiz
                      </button>
                    </div>
                  </div>

                  {modules.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No modules added yet. Add video, PDF, or quiz modules above.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {modules.map((module, index) => (
                        <div key={index} className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                          <div className="w-8 h-8 rounded-lg bg-card flex items-center justify-center">
                            {module.type === 'video' && <Video className="w-4 h-4 text-primary" />}
                            {module.type === 'pdf' && <FileText className="w-4 h-4 text-warning" />}
                            {module.type === 'quiz' && <HelpCircle className="w-4 h-4 text-success" />}
                          </div>
                          <input
                            type="text"
                            value={module.title}
                            onChange={(e) => updateModule(index, { title: e.target.value })}
                            className="flex-1 bg-transparent border-none focus:outline-none text-foreground"
                            placeholder="Module title"
                          />
                          <button
                            type="button"
                            onClick={() => removeModule(index)}
                            className="p-1 text-muted-foreground hover:text-destructive transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-3 p-6 border-t border-border">
                <button type="button" onClick={closeModal} className="btn-secondary flex-1">
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2">
                  <Save className="w-4 h-4" />
                  {editingCourse ? 'Update Course' : 'Create Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
