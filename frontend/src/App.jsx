// App.jsx
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home/Home';
import Login from './pages/Login';
import Register from './pages/Register/Register';
import Admin from './pages/Admin';
import VerifyCode from './pages/VerifyCode';
import Wallet from './pages/Wallet';
import Transacciones from './pages/Transacciones';
import SolicitarRetiro from './pages/SolicitarRetiro';
import Cupones from './pages/Cupones/Cupones';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify" element={<VerifyCode />} />
        <Route path="/wallet" element={<Wallet />} />
        <Route path="/transacciones" element={<Transacciones />} />
        <Route path="/retiros/solicitar" element={<SolicitarRetiro />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/cupones" element={<Cupones />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;