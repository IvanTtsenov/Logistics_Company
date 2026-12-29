import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, Outlet, useNavigate, useLocation } from 'react-router';
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import MyShipments from './pages/MyShipments.jsx';
import NotFound from './pages/NotFound.jsx';
import { getCurrentUser } from './services/api.js';
import { clearAuthSession, readAuthSession, saveAuthSession } from './services/authService.js';
import ShipmentForm from './pages/ShipmentForm.jsx';
import AdminPage from './pages/AdminPage.jsx';


// /login and /register: only for logged-out users
function OnlyLoggedOutPages({ session }) {
    return session ? <Navigate to={session.user?.role === "ADMIN" ? '/admin' : '/dashboard'} replace /> 
    : <Outlet />;
}

// /dashboard: only for logged-in users
function LoggedInOrOut({ session, checking }) {
    if (checking) {
        return <div className="app-loading" role="status">Проверка на сесията...</div>;
    }
    return session ? <Outlet /> : <Navigate to="/login" replace />;
}

function AdminOnly({ session }) {
    return session?.user?.role === "ADMIN"
        ? <Outlet />
        : <Navigate to="/dashboard" replace />;
}

function App() {
    const { pathname } = useLocation();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    const navigate = useNavigate();
    const [session, setSession] = useState(readAuthSession);
    const [checkingSession, setCheckingSession] = useState(Boolean(readAuthSession()));

    useEffect(() => {
        const stored = readAuthSession();
        if (!stored) return;

        let active = true;
        getCurrentUser(stored.token)
            .then((user) => { if (active) setSession({ ...stored, user }); })
            .catch(() => {
                clearAuthSession();
                if (active) setSession(null);
            })
            .finally(() => { if (active) setCheckingSession(false); });

        return () => { active = false; };
    }, []);

    function handleLogin(tokenResponse, user) {
        setSession(saveAuthSession(tokenResponse, user));
        console.log(tokenResponse.role);
        navigate(tokenResponse.role === "ADMIN" ? '/admin' : '/dashboard');
    }

    function handleLogout() {
        clearAuthSession();
        setSession(null);
        navigate('/');
    }

    return (
        <>
            <Routes>
                <Route path="/" element={<Home user={session?.user} onNavigate={navigate} onLogout={handleLogout} />} />
                <Route path="/about" element={<About user={session?.user} onNavigate={navigate} onLogout={handleLogout} />} />

                <Route element={<OnlyLoggedOutPages session={session} />}>
                    <Route path="/login" element={<Login onLogin={handleLogin} />} />
                    <Route path="/register" element={<Register />} />
                </Route>

                <Route element={<LoggedInOrOut session={session} checking={checkingSession} />}>
                    <Route path="/dashboard" element={<Dashboard user={session?.user} onLogout={handleLogout} />} />
                     <Route path="/my-shipments" element={
                         session?.user?.role === "CLIENT"
                             ? <MyShipments user={session.user} onLogout={handleLogout} />
                             : <Navigate to="/dashboard" replace />
                    } />
                    <Route path="/shipments" element={<ShipmentForm user={session?.user} onLogout={handleLogout} /> } />
                        <Route element={<AdminOnly session={session} />}>
                            <Route path="/admin" element={<AdminPage user={session?.user} onLogout={handleLogout} />} />
                        </Route>
                </Route>

                <Route path="*" element={<NotFound />} />
            </Routes>
        </>
    );
}

export default App;
