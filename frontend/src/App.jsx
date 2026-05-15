import { Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from './context/AuthContext';

import Login from './pages/Login';
import StudentDashboard from './pages/StudentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Settings from './pages/Settings';
import Layout from './components/Layout';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useContext(AuthContext);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

const RootHandler = () => {
  const { user } = useContext(AuthContext);
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'Admin') return <Navigate to="/admin" replace />;
  if (user.role === 'Teacher') return <Navigate to="/teacher" replace />;
  return <Navigate to="/student" replace />;
};

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<RootHandler />} />

      {/* Protected Routes using Layout Wrapper */}
      <Route path="/student" element={<ProtectedRoute allowedRoles={['Student']}><Layout /></ProtectedRoute>}>
         <Route index element={<StudentDashboard />} />
      </Route>

      <Route path="/teacher" element={<ProtectedRoute allowedRoles={['Teacher']}><Layout /></ProtectedRoute>}>
         <Route index element={<TeacherDashboard />} />
         <Route path="reports" element={<div className="p-8">Reports page coming soon</div>} />
      </Route>

      <Route path="/admin" element={<ProtectedRoute allowedRoles={['Admin']}><Layout /></ProtectedRoute>}>
         <Route index element={<AdminDashboard />} />
      </Route>

      {/* Global Setting Route allowed for all roles behind protected shell */}
      <Route path="/settings" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
         <Route index element={<Settings />} />
      </Route>
      
      <Route path="/unauthorized" element={<div className="p-10 font-bold text-red-500">Unauthorized Access!</div>} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
