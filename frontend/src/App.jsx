import './App.css'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './Pages/LoginPage/LoginPage';
import CreateAccount from './Pages/CreateAccount/CreateAccount';
import { HeaderMegaMenu } from './Components/Navbar/HeaderMegaMenu';
import FieldWorkerForm from './Pages/FieldWorker/FieldWorkerForm';
import AdminDashboard from './Pages/Admin/AdminDashboard';

function RootRedirect() {
  const role = localStorage.getItem("ngoRole");

  if (role === "admin") {
    return <Navigate to="/admin?tab=dashboard" replace />;
  }

  if (role === "field-worker") {
    return <Navigate to="/field-worker?tab=form" replace />;
  }

  return <Navigate to="/login" replace />;
}

function App() {
  return (
    <Router>
        <HeaderMegaMenu/>
        <Routes>
            <Route path='/' element={<RootRedirect/>}/>
            <Route path='/login' element={<LoginPage/>} />
            <Route path='/create-account' element={<CreateAccount/>} />
            <Route path='/field-worker' element={<FieldWorkerForm/>} />
            <Route path='/admin' element={<AdminDashboard/>} />
        </Routes>
    </Router>
  )
}

export default App
