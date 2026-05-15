import { useEffect, useState } from 'react';
import api from '../services/api';
import { Users, GraduationCap, BookOpen, AlertTriangle, UserPlus, CheckCircle } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Skeleton from '../components/ui/Skeleton';
import { motion, AnimatePresence } from 'framer-motion';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [teachers, setTeachers] = useState([]);
  
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [teacherId, setTeacherId] = useState('');

  const [toast, setToast] = useState({ show: false, msg: '', error: false });
  const [loading, setLoading] = useState(true);

  const notify = (msg, error = false) => {
    setToast({ show: true, msg, error });
    setTimeout(() => setToast({ show: false, msg: '', error: false }), 4000);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const statsRes = await api.get('/dashboard/summary');
        setStats(statsRes.data);
        const teachersRes = await api.get('/auth/teachers');
        setTeachers(teachersRes.data);
      } catch (err) {
        notify('Failed to load portal configuration', true);
      } finally { setLoading(false); }
    };
    fetchData();
  }, []);

  const handleCreateSubject = async (e) => {
    e.preventDefault();
    if (!teacherId) return notify('Please select a teacher', true);
    
    try {
      await api.post('/subjects', { name, code, teacherId });
      notify('Subject catalog updated successfully!');
      setName(''); setCode(''); setTeacherId('');
      
      const statsRes = await api.get('/dashboard/summary');
      setStats(statsRes.data);
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to sync with DB', true);
    }
  };

  if (loading) return <div className="p-8"><Skeleton className="h-40 mb-6" /><Skeleton className="h-96" /></div>;

  return (
    <div className="space-y-8">
      
      <AnimatePresence>
        {toast.show && (
          <motion.div initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -50, opacity: 0 }} className="fixed top-24 left-1/2 -translate-x-1/2 z-50">
            <div className={`px-6 py-3 rounded-full shadow-lg font-semibold flex items-center gap-2 ${toast.error ? 'bg-rose-500 text-white' : 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'}`}>
               {toast.error ? <AlertTriangle className="w-4 h-4"/> : <CheckCircle className="w-4 h-4"/>} {toast.msg}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <header>
        <h1 className="text-3xl font-display font-bold text-slate-900 dark:text-white">Admin Console</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Global oversight and configuration registry.</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
         <Card className="p-6 relative overflow-hidden group">
            <div className="absolute right-0 top-0 opacity-5 p-4 transition-transform group-hover:scale-110"><GraduationCap className="w-20 h-20 text-indigo-500"/></div>
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-1">Students</p>
            <h3 className="text-4xl font-black dark:text-white">{stats?.totalStudents || 0}</h3>
         </Card>
         <Card className="p-6 relative overflow-hidden group">
            <div className="absolute right-0 top-0 opacity-5 p-4 transition-transform group-hover:scale-110"><Users className="w-20 h-20 text-indigo-500"/></div>
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-1">Teachers</p>
            <h3 className="text-4xl font-black dark:text-white">{stats?.totalTeachers || 0}</h3>
         </Card>
         <Card className="p-6 relative overflow-hidden group">
            <div className="absolute right-0 top-0 opacity-5 p-4 transition-transform group-hover:scale-110"><BookOpen className="w-20 h-20 text-indigo-500"/></div>
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-1">Subjects Base</p>
            <h3 className="text-4xl font-black dark:text-white">{stats?.totalSubjects || 0}</h3>
         </Card>
         <Card className="p-6 relative overflow-hidden border-rose-200 dark:border-rose-900/50 bg-rose-50 dark:bg-rose-900/10">
            <p className="text-sm font-semibold text-rose-600 dark:text-rose-400 mb-1">System Alerts</p>
            <h3 className="text-4xl font-black text-rose-700 dark:text-rose-500">{stats?.totalAlerts || 0}</h3>
         </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
         <Card className="p-8 relative overflow-hidden">
             <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500"></div>
             <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg"><BookOpen className="w-5 h-5"/></div>
                <h2 className="text-xl font-bold dark:text-white">Registry: Create Subject</h2>
             </div>
             
             <form onSubmit={handleCreateSubject} className="space-y-5">
               <div>
                 <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Subject Name</label>
                 <input type="text" required value={name} onChange={e => setName(e.target.value)} className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-indigo-500 transition-colors dark:text-white" placeholder="e.g. Operating Systems" />
               </div>
               
               <div>
                 <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Identifier Code</label>
                 <input type="text" required value={code} onChange={e => setCode(e.target.value)} className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-indigo-500 transition-colors dark:text-white font-mono" placeholder="CS301" />
               </div>
               
               <div>
                 <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Lead Instructor</label>
                 {teachers.length === 0 ? (
                   <div className="p-3 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 rounded-xl text-sm font-medium flex gap-2"><AlertTriangle className="w-5 h-5"/> No teachers registered</div>
                 ) : (
                   <select required value={teacherId} onChange={e => setTeacherId(e.target.value)} className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-indigo-500 transition-colors dark:text-white">
                      <option value="" disabled>Select an instructor</option>
                      {teachers.map(t => <option key={t._id} value={t._id}>{t.name} ({t.email})</option>)}
                   </select>
                 )}
               </div>
               
               <Button type="submit" disabled={teachers.length === 0} className="w-full mt-4">Compile & Store Subject</Button>
             </form>
         </Card>

         <Card className="p-8 relative overflow-hidden flex flex-col justify-center items-center text-center border-dashed">
            <UserPlus className="w-16 h-16 text-slate-300 dark:text-slate-700 mb-4" />
            <h3 className="text-xl font-bold dark:text-white mb-2">User Registry System</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-6">Administrators do not create users manually. Instructors and Students self-register via the outer authentication gateway using their designated tokens or endpoints.</p>
            <div className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-xs font-mono rounded-lg text-slate-600 dark:text-slate-400">/api/auth/register</div>
         </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
