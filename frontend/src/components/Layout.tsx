import { Link, Outlet } from 'react-router-dom';
import { MessageSquare, Users, History, ClipboardList } from 'lucide-react';

const Layout = () => {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <nav className="bg-blue-600 text-white shadow-lg">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex items-center justify-between h-16">
                        <h1 className="text-xl font-bold">Healthcare Assistant</h1>
                        <div className="flex space-x-4">
                            <Link
                                to="/"
                                className="flex items-center px-3 py-2 rounded-md hover:bg-blue-700 transition-colors"
                            >
                                <MessageSquare className="w-5 h-5 mr-2" />
                                Chat
                            </Link>
                            <Link
                                to="/history"
                                className="flex items-center px-3 py-2 rounded-md hover:bg-blue-700 transition-colors"
                            >
                                <History className="w-5 h-5 mr-2" />
                                History
                            </Link>
                            <div className="border-l border-blue-500 mx-2 h-6 self-center"></div>
                            <Link
                                to="/doctors"
                                className="flex items-center px-3 py-2 rounded-md hover:bg-blue-700 transition-colors"
                            >
                                <Users className="w-5 h-5 mr-2" />
                                Doctors
                            </Link>
                            <Link
                                to="/appointments"
                                className="flex items-center px-3 py-2 rounded-md hover:bg-blue-700 transition-colors"
                            >
                                <ClipboardList className="w-5 h-5 mr-2" />
                                Appointments
                            </Link>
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
