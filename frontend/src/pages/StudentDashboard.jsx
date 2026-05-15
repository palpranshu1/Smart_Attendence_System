import { useEffect, useState, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell 
} from 'recharts';
import { 
  BookOpen, CheckCircle, AlertTriangle, Info, PlusCircle, Check, Bell 
} from 'lucide-react';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Skeleton from '../components/ui/Skeleton';

const StudentDashboard = () => {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('enrolled');
  const [loading, setLoading] = useState(true);
  
  const [predictions, setPredictions] = useState([]);
  const [enrolledSubjects, setEnrolledSubjects] = useState([]);
  const [availableSubjects, setAvailableSubjects] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [toast, setToast] = useState({ visible: false, message: '', isError: false });

  const showToast = (message, isError = false) => {
    setToast({ visible: true, message, isError });
    setTimeout(() => setToast({ visible: false, message: '', isError: false }), 4000);
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [predRes, enrolledRes, availableRes, alertsRes] = await Promise.all([
        api.get(`/predictor/${user._id}`),
        api.get(`/subjects/student/${user._id}`),
        api.get('/subjects'),
        api.get(`/alerts/${user._id}`)
      ]);
      
      setPredictions(predRes.data);
      setEnrolledSubjects(enrolledRes.data);
      setAlerts(alertsRes.data);

      const enrolledIds = enrolledRes.data.map(s => s._id);
      setAvailableSubjects(availableRes.data.filter(s => !enrolledIds.includes(s._id)));
    } catch (error) {
      showToast('Failed to load dashboard data', true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleEnroll = async (subjectId) => {
    try {
      await api.post('/subjects/enroll', { studentId: user._id, subjectId });
      showToast('Successfully enrolled!');
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to enroll', true);
    }
  };

  const getStatusDetails = (status) => {
    switch (status) {
      case 'SAFE': return { color: 'emerald', icon: <CheckCircle className="w-4 h-4 mr-1" /> };
      case 'RISK': return { color: 'amber', icon: <AlertTriangle className="w-4 h-4 mr-1" /> };
      case 'UNSAFE': return { color: 'rose', icon: <AlertTriangle className="w-4 h-4 mr-1" /> };
      default: return { color: 'slate', icon: <Info className="w-4 h-4 mr-1" /> };
    }
  };

  // Prepare Chart Data mapping enrolled subjects to predictions
  const chartData = enrolledSubjects.map(sub => {
    const p = predictions.find(pred => pred.subjectId === sub._id);
    return {
      name: sub.code,
      fullName: sub.name,
      percentage: p ? p.percentage : 100,
      fill: p ? (p.percentage >= 75 ? '#10b981' : '#ef4444') : '#94a3b8'
    };
  });

  const overallPercentage = predictions.length > 0 
    ? (predictions.reduce((acc, curr) => acc + curr.percentage, 0) / predictions.length).toFixed(1)
    : 100;

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300 } }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-32" /> <Skeleton className="h-32" /> <Skeleton className="h-32" />
        </div>
        <Skeleton className="h-[400px]" />
      </div>
    );
  }

  return (
    <div className="space-y-8 relative">
      <header>
        <h1 className="text-3xl font-display font-bold text-slate-900 dark:text-white">Student Overview</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Track your attendance and resolve risks across all subjects.</p>
      </header>

      {/* Modern Toast */}
      <motion.div initial={{ y: 50, opacity: 0 }} animate={toast.visible ? { y: 0, opacity: 1 } : { y: 50, opacity: 0 }} className="fixed bottom-8 right-8 z-50">
        {toast.visible && (
          <div className={`px-6 py-4 rounded-xl shadow-2xl font-semibold flex items-center gap-3 ${toast.isError ? 'bg-rose-500 text-white' : 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'}`}>
            {toast.isError ? <AlertTriangle className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
            {toast.message}
          </div>
        )}
      </motion.div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 overflow-hidden relative" hover>
           <div className="absolute top-0 right-0 p-4 opacity-10">
              <BookOpen className="w-16 h-16 text-indigo-500" />
           </div>
           <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-1">Enrolled Subjects</p>
           <h3 className="text-4xl font-bold dark:text-white">{enrolledSubjects.length}</h3>
        </Card>
        
        <Card className="p-6 overflow-hidden relative" hover>
           <div className="absolute top-0 right-0 p-4 opacity-10">
              <CheckCircle className="w-16 h-16 text-emerald-500" />
           </div>
           <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-1">Avg. Attendance</p>
           <h3 className="text-4xl font-bold dark:text-white">{overallPercentage}%</h3>
        </Card>

        <Card className="p-6 overflow-hidden relative bg-gradient-to-br from-rose-500 to-red-600 border-none sm:col-span-full md:col-span-1" hover>
           <p className="text-sm font-semibold text-rose-100 mb-1">Active Alerts</p>
           <h3 className="text-4xl font-bold text-white">{alerts.length}</h3>
           {alerts.length > 0 && <p className="text-rose-200 text-xs font-semibold mt-2">Requires immediate attention</p>}
        </Card>
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         
         {/* Left Column (Charts and Available Subjects) */}
         <div className="lg:col-span-2 space-y-8">
            {enrolledSubjects.length > 0 && (
              <Card className="p-6">
                 <h3 className="text-lg font-bold mb-6 dark:text-white flex items-center gap-2"><BarChart className="w-5 h-5 text-indigo-500" /> Subject Attendance Distribution</h3>
                 <div className="h-64 mt-4 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" opacity={0.3} />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} domain={[0, 100]} />
                        <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                        <Bar dataKey="percentage" radius={[6, 6, 0, 0]}>
                          {chartData.map((entry, index) => (
                             <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                 </div>
              </Card>
            )}

            <div className="flex items-center justify-between mb-4 mt-8">
               <h3 className="text-xl font-bold dark:text-white">Subject Enrollment</h3>
               <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                 <button onClick={() => setActiveTab('enrolled')} className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-all ${activeTab === 'enrolled' ? 'bg-white dark:bg-slate-700 shadow-sm dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>My Subjects</button>
                 <button onClick={() => setActiveTab('available')} className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-all ${activeTab === 'available' ? 'bg-white dark:bg-slate-700 shadow-sm dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>Discover</button>
               </div>
            </div>

            <motion.div variants={containerVariants} initial="hidden" animate="show" key={activeTab}>
               {activeTab === 'enrolled' ? (
                 enrolledSubjects.length === 0 ? <p className="text-slate-500 italic p-6">No enrolled subjects. Click Discover to enroll.</p> :
                 <div className="grid sm:grid-cols-2 gap-4">
                    {enrolledSubjects.map(sub => {
                       const p = predictions.find(pred => pred.subjectId === sub._id) || { percentage: 100, A: 0, T: 0, status: 'SAFE', recommendation: 'No data.' };
                       const { color, icon } = getStatusDetails(p.status);
                       
                       return (
                         <motion.div variants={itemVariants} key={sub._id}>
                           <Card className="p-5 overflow-hidden group">
                              <div className="flex justify-between items-start mb-6">
                                 <div>
                                   <Badge color={color} className="mb-3">{icon} {p.status}</Badge>
                                   <h4 className="font-bold text-lg dark:text-white leading-tight">{sub.name}</h4>
                                   <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono">{sub.code}</p>
                                 </div>
                                 <div className="text-right">
                                   <span className="text-2xl font-black dark:text-white">{p.percentage}%</span>
                                 </div>
                              </div>
                              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden mb-4">
                                 <motion.div initial={{ width: 0 }} animate={{ width: `${p.percentage}%` }} transition={{ duration: 1, ease: 'easeOut' }} className={`h-full ${p.percentage >= 75 ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                              </div>
                              <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border border-slate-100 dark:border-slate-800">
                                 <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Smart Predictor</p>
                                 <p className="text-sm text-slate-700 dark:text-slate-300">{p.recommendation}</p>
                              </div>
                           </Card>
                         </motion.div>
                       );
                    })}
                 </div>
               ) : (
                 <div className="grid sm:grid-cols-2 gap-4">
                    {availableSubjects.map(sub => (
                      <motion.div variants={itemVariants} key={sub._id}>
                        <Card className="p-5 flex flex-col justify-between h-full">
                           <div>
                             <h4 className="font-bold text-lg dark:text-white leading-tight">{sub.name}</h4>
                             <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">{sub.code} • Prof. {sub.teacher?.name}</p>
                           </div>
                           <button onClick={() => handleEnroll(sub._id)} className="w-full mt-4 flex items-center justify-center gap-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-2 rounded-lg text-sm font-semibold hover:bg-slate-800 dark:hover:bg-slate-200 transition">
                             <PlusCircle className="w-4 h-4" /> Enroll Course
                           </button>
                        </Card>
                      </motion.div>
                    ))}
                    {availableSubjects.length === 0 && <p className="text-slate-500 p-4">No new subjects available.</p>}
                 </div>
               )}
            </motion.div>
         </div>

         {/* Right Sidebar (Alerts Widget) */}
         <div className="space-y-6">
            <h3 className="text-xl font-bold dark:text-white inline-flex items-center gap-2"><Bell className="w-5 h-5 text-indigo-500" /> Notifications Feed</h3>
            {alerts.length === 0 ? (
              <Card className="p-8 text-center border-dashed">
                <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3">
                   <Check className="w-6 h-6" />
                </div>
                <p className="font-bold text-slate-700 dark:text-slate-300">All clear!</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">No attendance risks detected.</p>
              </Card>
            ) : (
              <div className="space-y-4">
                 {alerts.map(a => (
                    <motion.div initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} key={a._id} className="relative p-4 rounded-xl shadow-sm border-l-4 border-l-rose-500 bg-white dark:bg-slate-900 dark:border-slate-800 flex items-start gap-3">
                       <span className="relative flex h-3 w-3 mt-1 shrink-0">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
                       </span>
                       <div>
                         <p className="text-sm font-bold text-slate-900 dark:text-white">{a.subject?.code} Warning</p>
                         <p className="text-xs text-rose-600 dark:text-rose-400 mt-1 font-medium leading-relaxed">{a.message}</p>
                         <p className="text-[10px] text-slate-400 mt-3 font-mono">{new Date(a.createdAt).toLocaleString()}</p>
                       </div>
                    </motion.div>
                 ))}
              </div>
            )}
         </div>

      </div>
    </div>
  );
};

export default StudentDashboard;
