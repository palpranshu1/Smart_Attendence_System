import { useEffect, useState, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Calendar, Settings2, Search, Edit3, Trash2, X, Check, CheckCircle, AlertTriangle } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Skeleton from '../components/ui/Skeleton';

const TeacherDashboard = () => {
  const { user } = useContext(AuthContext);
  const [activeView, setActiveView] = useState('mark'); // 'mark' | 'audit'
  
  const [loading, setLoading] = useState(true);
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  
  // States
  const [attendanceData, setAttendanceData] = useState({});
  const [markDate, setMarkDate] = useState(new Date().toISOString().split('T')[0]);
  
  // Audit Records States
  const [records, setRecords] = useState([]);
  const [filterDate, setFilterDate] = useState('');
  
  // Modals
  const [toast, setToast] = useState({ show: false, msg: '', error: false });
  const [editModal, setEditModal] = useState({ show: false, record: null, status: '' });
  const [deleteModal, setDeleteModal] = useState({ show: false, recordId: null });

  const notify = (msg, error = false) => {
    setToast({ show: true, msg, error });
    setTimeout(() => setToast({ show: false, msg: '', error: false }), 3000);
  };

  useEffect(() => {
    const fetchInit = async () => {
      try {
        const res = await api.get('/subjects');
        setSubjects(res.data);
      } catch (err) {
        notify('Failed to connect to API', true);
      } finally {
        setLoading(false);
      }
    };
    fetchInit();
  }, []);

  const selectSubject = (sub) => {
    setSelectedSubject(sub);
    if (activeView === 'mark') {
       const initial = {};
       sub.students?.forEach(st => initial[st._id] = 'Present');
       setAttendanceData(initial);
    } else {
       fetchRecords(sub._id, filterDate);
    }
  };

  const fetchRecords = async (subId, dateStr) => {
    try {
      const { data } = await api.get(`/attendance/subject/${subId}${dateStr ? `?date=${dateStr}` : ''}`);
      setRecords(data);
    } catch {
      notify('Failed to retrieve records', true);
    }
  };

  const submitAttendance = async () => {
    if (!selectedSubject) return;
    try {
      const payload = Object.keys(attendanceData).map(id => ({ studentId: id, status: attendanceData[id] }));
      await api.post('/attendance/mark', { subjectId: selectedSubject._id, date: markDate, studentsData: payload });
      notify('Class attendance successfully synced!');
      setSelectedSubject(null);
    } catch (err) {
      notify(err.response?.data?.message || 'Upload failed', true);
    }
  };

  const execEdit = async () => {
    try {
      await api.put(`/attendance/${editModal.record._id}`, { status: editModal.status });
      notify('Record updated');
      setEditModal({ show: false, record: null, status: '' });
      fetchRecords(selectedSubject._id, filterDate);
    } catch { notify('Edit failed', true); }
  };

  const execDelete = async () => {
    try {
      await api.delete(`/attendance/${deleteModal.recordId}`);
      notify('Record permanently deleted');
      setDeleteModal({ show: false, recordId: null });
      fetchRecords(selectedSubject._id, filterDate);
    } catch { notify('Delete failed', true); }
  };

  if (loading) return <div className="p-8"><Skeleton className="h-40 mb-4" /><Skeleton className="h-96" /></div>;

  return (
    <div className="space-y-6">
      
      {/* Toast Notification */}
      <AnimatePresence>
        {toast.show && (
          <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} className="fixed bottom-6 right-6 z-50">
            <div className={`px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 text-sm font-semibold ${toast.error ? 'bg-rose-500 text-white' : 'bg-slate-900 text-white dark:bg-indigo-600'}`}>
               {toast.error ? <AlertTriangle className="w-5 h-5"/> : <CheckCircle className="w-5 h-5"/>} {toast.msg}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900 dark:text-white">Classrooms Console</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Select a class to execute operations or audit records.</p>
        </div>
        
        <div className="flex bg-slate-100 dark:bg-slate-900/50 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
           <button onClick={() => { setActiveView('mark'); setSelectedSubject(null); }} className={`px-5 py-2 text-sm font-medium rounded-lg transition-all ${activeView === 'mark' ? 'bg-white dark:bg-slate-800 shadow text-indigo-600 dark:text-indigo-400' : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}`}>Take Roll</button>
           <button onClick={() => { setActiveView('audit'); setSelectedSubject(null); }} className={`px-5 py-2 text-sm font-medium rounded-lg transition-all ${activeView === 'audit' ? 'bg-white dark:bg-slate-800 shadow text-indigo-600 dark:text-indigo-400' : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}`}>Audit DB</button>
        </div>
      </header>

      {/* Main Container */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
         
         {/* Subject Selector Sidebar */}
         <div className="md:col-span-1 space-y-3">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Your Subjects</p>
            {subjects.map(sub => (
               <button 
                  key={sub._id} 
                  onClick={() => selectSubject(sub)}
                  className={`w-full text-left px-4 py-4 rounded-2xl border transition-all ${selectedSubject?._id === sub._id ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-400'}`}
               >
                  <h4 className="font-bold tracking-tight">{sub.name}</h4>
                  <p className={`text-xs mt-1 font-mono ${selectedSubject?._id === sub._id ? 'text-indigo-200' : 'text-slate-400'}`}>{sub.code}</p>
               </button>
            ))}
            {subjects.length === 0 && <p className="text-sm text-slate-500">No subjects assigned to you.</p>}
         </div>

         {/* Right Operations Pane */}
         <div className="md:col-span-3">
            {!selectedSubject ? (
               <Card className="p-16 flex flex-col items-center justify-center text-center border-dashed border-2 bg-transparent dark:bg-transparent shadow-none">
                  <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
                     <Settings2 className="w-8 h-8 text-slate-400" />
                  </div>
                  <h3 className="text-xl font-bold dark:text-white">Workspace Idle</h3>
                  <p className="text-slate-500 mt-2 max-w-sm">Please select a subject from the panel on the left to begin modifying records.</p>
               </Card>
            ) : (
               <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} key={selectedSubject._id + activeView}>
                  <Card className="overflow-hidden">
                     
                     {/* ================= TAKE ROLL VIEW ================= */}
                     {activeView === 'mark' && (
                        <div>
                           <div className="bg-slate-50 dark:bg-slate-800/40 p-6 border-b border-slate-200 dark:border-slate-800 flex flex-wrap justify-between items-center gap-4">
                              <div className="flex items-center gap-3">
                                 <Calendar className="w-5 h-5 text-indigo-500" />
                                 <input type="date" value={markDate} onChange={e => setMarkDate(e.target.value)} className="bg-transparent font-medium border-b-2 border-indigo-200 dark:border-indigo-900 outline-none focus:border-indigo-600 dark:text-white" />
                              </div>
                              <div className="flex items-center gap-3 bg-white dark:bg-slate-900 px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm">
                                 <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-2">Bulk Controls:</span>
                                 <button onClick={() => { const u={}; selectedSubject.students.forEach(s => u[s._id]='Present'); setAttendanceData(u); }} className="px-3 py-1 text-xs font-bold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400 rounded transition">All Present</button>
                                 <button onClick={() => { const u={}; selectedSubject.students.forEach(s => u[s._id]='Absent'); setAttendanceData(u); }} className="px-3 py-1 text-xs font-bold bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-900/30 dark:text-rose-400 rounded transition">All Absent</button>
                              </div>
                           </div>
                           
                           <div className="p-0">
                              <table className="w-full text-left">
                                 <tbody>
                                    {(selectedSubject.students || []).map(st => (
                                       <tr key={st._id} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors">
                                          <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">{st.name}</td>
                                          <td className="px-6 py-4 text-right">
                                             <div className="inline-flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1 border border-slate-200 dark:border-slate-700">
                                                <button onClick={() => setAttendanceData(prev => ({...prev, [st._id]: 'Present'}))} className={`px-4 py-1.5 text-xs font-bold rounded-md transition ${attendanceData[st._id] === 'Present' ? 'bg-white shadow text-emerald-600 dark:bg-slate-600 dark:text-emerald-400' : 'text-slate-500'}`}>Present</button>
                                                <button onClick={() => setAttendanceData(prev => ({...prev, [st._id]: 'Absent'}))} className={`px-4 py-1.5 text-xs font-bold rounded-md transition ${attendanceData[st._id] === 'Absent' ? 'bg-white shadow text-rose-600 dark:bg-slate-600 dark:text-rose-400' : 'text-slate-500'}`}>Absent</button>
                                             </div>
                                          </td>
                                       </tr>
                                    ))}
                                 </tbody>
                              </table>
                              {!selectedSubject.students?.length && <p className="text-center py-12 text-slate-400">Class roster is empty.</p>}
                           </div>

                           <div className="p-6 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800">
                              <Button onClick={submitAttendance} className="w-full h-12 shadow-md">Compile & Commit Registry</Button>
                           </div>
                        </div>
                     )}

                     {/* ================= AUDIT VIEW ================= */}
                     {activeView === 'audit' && (
                        <div>
                           <form onSubmit={e => { e.preventDefault(); fetchRecords(selectedSubject._id, filterDate); }} className="bg-slate-50 dark:bg-slate-800/40 p-6 border-b border-slate-200 dark:border-slate-800 flex gap-4">
                              <div className="relative flex-1">
                                 <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400"/>
                                 <input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)} className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-indigo-500 transition-all dark:text-white" />
                              </div>
                              <Button type="submit" variant="secondary">Filter Data</Button>
                           </form>

                           <div className="overflow-x-auto min-h-[400px]">
                              <table className="w-full text-left font-sans">
                                 <thead className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
                                    <tr className="text-xs uppercase tracking-wider text-slate-500 font-bold">
                                       <th className="px-6 py-4">Session Date</th>
                                       <th className="px-6 py-4">Student Name</th>
                                       <th className="px-6 py-4">Constraint</th>
                                       <th className="px-6 py-4 text-right">Overrides</th>
                                    </tr>
                                 </thead>
                                 <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                                    {records.map(r => (
                                       <tr key={r._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/20">
                                          <td className="px-6 py-4 text-sm font-mono text-slate-600 dark:text-slate-400">{new Date(r.date).toLocaleDateString()}</td>
                                          <td className="px-6 py-4 text-sm font-semibold dark:text-white">{r.student?.name}</td>
                                          <td className="px-6 py-4">
                                            <Badge color={r.status === 'Present' ? 'emerald' : 'rose'}>{r.status}</Badge>
                                          </td>
                                          <td className="px-6 py-4 text-right space-x-2">
                                             <button onClick={() => setEditModal({ show: true, record: r, status: r.status })} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition"><Edit3 className="w-4 h-4"/></button>
                                             <button onClick={() => setDeleteModal({ show: true, recordId: r._id })} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg transition"><Trash2 className="w-4 h-4"/></button>
                                          </td>
                                       </tr>
                                    ))}
                                 </tbody>
                              </table>
                              {records.length === 0 && <p className="text-center py-20 text-slate-400">No database schemas matched.</p>}
                           </div>
                        </div>
                     )}
                  </Card>
               </motion.div>
            )}
         </div>

      </div>

      {/* Editor Modal */}
      <AnimatePresence>
         {editModal.show && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setEditModal({...editModal, show: false})} />
               <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative bg-white dark:bg-slate-900 w-full max-w-sm p-6 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800">
                  <div className="flex justify-between items-center mb-5">
                    <h3 className="text-lg font-bold dark:text-white">Overwrite Entry</h3>
                    <button onClick={() => setEditModal({...editModal, show: false})} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4"/></button>
                  </div>
                  <div className="space-y-4 mb-6">
                    <div>
                       <label className="text-xs font-bold text-slate-500 uppercase">Target Student</label>
                       <p className="font-medium dark:text-slate-300 mt-1">{editModal.record.student?.name}</p>
                    </div>
                    <div>
                       <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">New Status</label>
                       <select value={editModal.status} onChange={e => setEditModal({...editModal, status: e.target.value})} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-indigo-500 dark:text-white">
                         <option value="Present">Present</option>
                         <option value="Absent">Absent</option>
                       </select>
                    </div>
                  </div>
                  <Button onClick={execEdit} className="w-full">Commit Override</Button>
               </motion.div>
            </div>
         )}

         {/* Delete Modal */}
         {deleteModal.show && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setDeleteModal({...deleteModal, show: false})} />
               <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} className="relative bg-white dark:bg-slate-900 w-full max-w-sm p-6 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 text-center">
                  <div className="w-14 h-14 bg-rose-100 dark:bg-rose-900/30 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4">
                     <Trash2 className="w-6 h-6"/>
                  </div>
                  <h3 className="text-lg font-bold dark:text-white mb-2">Destructive Action</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">This record will be permanently purged from the database. System metrics will automatically self-resolve.</p>
                  <div className="flex gap-3">
                     <Button variant="secondary" className="flex-1" onClick={() => setDeleteModal({...deleteModal, show: false})}>Cancel</Button>
                     <Button variant="danger" className="flex-1" onClick={execDelete}>Purge</Button>
                  </div>
               </motion.div>
            </div>
         )}
      </AnimatePresence>

    </div>
  );
};

export default TeacherDashboard;
