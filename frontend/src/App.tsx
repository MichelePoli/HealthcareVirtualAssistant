import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ChatInterface from './components/ChatInterface';
import DoctorList from './pages/DoctorList';
import BookAppointment from './pages/BookAppointment';
import AppointmentList from './pages/AppointmentList';
import ChatHistoryPage from './pages/ChatHistory';
import './index.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={
            <div className="flex items-center justify-center p-4 h-full">
              <div className="w-full max-w-4xl bg-white rounded-xl shadow-lg overflow-hidden h-[80vh] flex flex-col">
                <ChatInterface />
              </div>
            </div>
          } />
          <Route path="history" element={<ChatHistoryPage />} />
          <Route path="doctors" element={<DoctorList />} />
          <Route path="book" element={<BookAppointment />} />
          <Route path="appointments" element={<AppointmentList />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
