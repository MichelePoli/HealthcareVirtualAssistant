import { Link, Outlet, useNavigate } from 'react-router-dom';
import { MessageSquare, Users, History, ClipboardList, LogOut, User as UserIcon, LayoutDashboard, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Layout = () => {
    const { user, role, logout, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (!isAuthenticated) return <main className="flex-1"><Outlet /></main>;

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <nav className="bg-blue-600 text-white shadow-lg sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center space-x-2">
                            <div className="bg-white/10 p-1.5 rounded-lg">
                                <ShieldCheck className="w-6 h-6" />
                            </div>
                            <h1 className="text-xl font-bold tracking-tight">Healthcare Assistant</h1>
                        </div>

                        <div className="flex items-center space-x-4">
                            {/* Role-based Navigation */}
                            <div className="flex items-center bg-blue-700/50 rounded-xl px-1 py-1 mr-4">
                                {role === 'patient' ? (
                                    <>
                                        <Link
                                            to="/"
                                            className="flex items-center px-3 py-1.5 rounded-lg hover:bg-white/10 transition-colors text-sm font-medium"
                                        >
                                            <MessageSquare className="w-4 h-4 mr-2" />
                                            Chat
                                        </Link>
                                        <Link
                                            to="/history"
                                            className="flex items-center px-3 py-1.5 rounded-lg hover:bg-white/10 transition-colors text-sm font-medium"
                                        >
                                            <History className="w-4 h-4 mr-2" />
                                            History
                                        </Link>
                                        <Link
                                            to="/doctors"
                                            className="flex items-center px-3 py-1.5 rounded-lg hover:bg-white/10 transition-colors text-sm font-medium"
                                        >
                                            <Users className="w-4 h-4 mr-2" />
                                            Doctors
                                        </Link>
                                        <Link
                                            to="/appointments"
                                            className="flex items-center px-3 py-1.5 rounded-lg hover:bg-white/10 transition-colors text-sm font-medium"
                                        >
                                            <ClipboardList className="w-4 h-4 mr-2" />
                                            My Bookings
                                        </Link>
                                    </>
                                ) : (
                                    <>
                                        <Link
                                            to="/doctor/dashboard"
                                            className="flex items-center px-3 py-1.5 rounded-lg hover:bg-white/10 transition-colors text-sm font-medium"
                                        >
                                            <LayoutDashboard className="w-4 h-4 mr-2" />
                                            Dashboard
                                        </Link>
                                    </>
                                )}
                            </div>

                            {/* User Profile & Logout */}
                            <div className="flex items-center space-x-3 border-l border-blue-500 pl-4">
                                <div className="text-right hidden sm:block">
                                    <p className="text-xs font-bold uppercase tracking-widest text-blue-200">
                                        {role}
                                    </p>
                                    <p className="text-sm font-medium">
                                        {user?.first_name} {user?.last_name}
                                    </p>
                                </div>
                                <div className="bg-white/20 p-2 rounded-full">
                                    <UserIcon className="w-5 h-5" />
                                </div>
                                <button
                                    onClick={handleLogout}
                                    className="p-2 hover:bg-red-500 rounded-full transition-colors group"
                                    title="Logout"
                                >
                                    <LogOut className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>
            <main className="flex-1">
                <Outlet />
            </main>
        </div>
    );
};

export default Layout;
