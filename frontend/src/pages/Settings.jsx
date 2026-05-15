import { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { User, Lock, Sliders, AlertTriangle, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Settings = () => {
  const { user, dispatch } = useContext(AuthContext);

  // States
  const [profileName, setProfileName] = useState(user?.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [targetConfig, setTargetConfig] = useState(75);

  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ show: false, msg: '', error: false });

  const notify = (msg, error = false) => {
    setToast({ show: true, msg, error });
    setTimeout(() => setToast({ show: false, msg: '', error: false }), 4000);
  };

  useEffect(() => {
    if (user?.role === 'Admin') {
      api.get('/config').then(res => setTargetConfig(res.data.targetPercentage)).catch(() => {});
    }
  }, [user]);

  const handleUpdateProfile = async () => {
    if (!profileName.trim()) return notify('Name cannot be empty', true);
    setLoading(true);
    try {
      const res = await api.put('/auth/profile', { name: profileName });
      dispatch({ type: 'LOGIN_SUCCESS', payload: res.data });
      localStorage.setItem('user', JSON.stringify(res.data));
      notify('Profile updated successfully');
    } catch (err) {
      notify(err.response?.data?.message || 'Update failed', true);
    } finally { setLoading(false); }
  };

  const handleUpdatePassword = async () => {
    if (!currentPassword || !newPassword) return notify('Please fill all password fields', true);
    setLoading(true);
    try {
      await api.put('/auth/password', { currentPassword, newPassword });
      notify('Password updated successfully');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      notify(err.response?.data?.message || 'Password update failed', true);
    } finally { setLoading(false); }
  };

  const handleUpdateConfig = async () => {
    if (targetConfig <= 0 || targetConfig > 100) return notify('Target must be between 1-100%', true);
    setLoading(true);
    try {
      await api.put('/config', { targetPercentage: targetConfig });
      notify('Global attendance threshold updated');
    } catch (err) {
      notify('Failed to update config', true);
    } finally { setLoading(false); }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      
      <AnimatePresence>
        {toast.show && (
          <motion.div initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -50, opacity: 0 }} className="fixed top-24 left-1/2 -translate-x-1/2 z-50">
            <div className={`px-6 py-3 rounded-full shadow-lg font-semibold flex items-center gap-2 ${toast.error ? 'bg-rose-500 text-white' : 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'}`}>
               {toast.error ? <AlertTriangle className="w-4 h-4"/> : <CheckCircle className="w-4 h-4"/>} {toast.msg}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="border-b border-slate-200 dark:border-slate-800 pb-6">
        <h1 className="text-3xl font-display font-bold text-slate-900 dark:text-white">Account Settings</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your profile, security bounds, and system preferences.</p>
      </header>

      <div className="grid gap-8">
        
        {/* Profile Card */}
        <Card className="overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 flex items-center gap-3">
             <User className="w-5 h-5 text-indigo-500" />
             <h2 className="font-bold text-slate-900 dark:text-white">Public Profile</h2>
          </div>
          <div className="p-6 space-y-5">
             <div className="flex items-center gap-6 pb-6 border-b border-slate-100 dark:border-slate-800/50">
               <div className="w-20 h-20 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-2xl font-bold border-2 border-white dark:border-slate-800 shadow-md">
                 {user?.name.charAt(0)}
               </div>
               <div>
                  <Button variant="secondary" size="sm" onClick={() => notify('Avatar upload disabled in this environment', true)}>Upload new avatar</Button>
                  <p className="text-xs text-slate-500 mt-2">Maximum file size 2MB.</p>
               </div>
             </div>

             <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Display Name</label>
                  <input type="text" value={profileName} onChange={e => setProfileName(e.target.value)} className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-indigo-500 dark:text-white transition-colors" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Email Identity</label>
                  <input type="email" value={user?.email || ''} disabled className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-500 cursor-not-allowed" />
                </div>
             </div>
             
             <div className="pt-4 flex justify-end">
                <Button onClick={handleUpdateProfile} disabled={loading}>
                   {loading ? 'Saving...' : 'Save Profile'}
                </Button>
             </div>
          </div>
        </Card>

        {/* Security / Password */}
        <Card className="overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 flex items-center gap-3">
             <Lock className="w-5 h-5 text-slate-500" />
             <h2 className="font-bold text-slate-900 dark:text-white">Security Controls</h2>
          </div>
          <div className="p-6 space-y-5 flex flex-col md:flex-row md:items-start gap-8">
             <div className="md:w-1/3">
                <h4 className="font-bold dark:text-white mb-1">Passkey Override</h4>
                <p className="text-sm text-slate-500">Ensure your account operates with a lengthy, robust cryptographic secret.</p>
             </div>
             <div className="flex-1 space-y-4">
                <input type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} placeholder="Current Password" className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-indigo-500 dark:text-white transition-colors" />
                <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="New Password" className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-indigo-500 dark:text-white transition-colors" />
                <Button variant="secondary" onClick={handleUpdatePassword} disabled={loading}>
                   {loading ? 'Updating...' : 'Update Credentials'}
                </Button>
             </div>
          </div>
        </Card>

        {/* Global Configurations */}
        {user?.role === 'Admin' && (
           <Card className="overflow-hidden border-indigo-200 dark:border-indigo-900 bg-indigo-50/30 dark:bg-indigo-900/10">
             <div className="px-6 py-5 border-b border-indigo-100 dark:border-indigo-900/50 flex items-center gap-3">
                <Sliders className="w-5 h-5 text-indigo-500" />
                <h2 className="font-bold text-indigo-900 dark:text-indigo-400">System Bounds (Admin Only)</h2>
             </div>
             <div className="p-6 space-y-5 flex flex-col md:flex-row md:items-center justify-between gap-8">
                <div className="md:w-1/2">
                   <h4 className="font-bold dark:text-white mb-1">Global Target Attendance</h4>
                   <p className="text-sm text-slate-500">Modify the architectural scalar controlling Predictor risk evaluations.</p>
                </div>
                <div className="flex items-center gap-4">
                   <input type="number" value={targetConfig} onChange={e => setTargetConfig(Number(e.target.value))} className="w-24 px-4 py-2 text-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-black text-xl text-indigo-600 outline-none transition-colors" min={0} max={100}/>
                   <span className="font-bold text-slate-400 text-xl">%</span>
                   <Button onClick={handleUpdateConfig} disabled={loading}>Commit Variable</Button>
                </div>
             </div>
           </Card>
        )}

      </div>
    </div>
  );
};

export default Settings;
