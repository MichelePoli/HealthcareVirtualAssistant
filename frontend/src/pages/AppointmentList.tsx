import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, Clock, User, ClipboardList } from 'lucide-react';

interface Appointment {
    id: number;
    appointment_time: string;
    reason: string;
    doctor: {
        first_name: string;
        last_name: string;
        specialization: string;
    };
}

const AppointmentList: React.FC = () => {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);
    const patient_id = 1; // Demo patient

    useEffect(() => {
        const fetchAppointments = async () => {
            try {
                const response = await axios.get(`http://localhost:5001/api/appointments/patient/${patient_id}`);
                setAppointments(response.data);
            } catch (error) {
                console.error("Error fetching appointments:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchAppointments();
    }, []);

    if (loading) return <div className="p-8 text-center">Loading appointments...</div>;

    return (
        <div className="max-w-4xl mx-auto p-6">
            <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center">
                <Calendar className="mr-2 text-blue-600" />
                My Appointments
            </h2>

            {appointments.length === 0 ? (
                <div className="bg-white p-8 rounded-xl shadow-md text-center border border-gray-100">
                    <ClipboardList className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">You have no appointments yet.</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {appointments.map((apt) => (
                        <div key={apt.id} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between hover:shadow-md transition-shadow">
                            <div className="flex items-start mb-4 md:mb-0">
                                <div className="p-3 bg-blue-50 rounded-lg mr-4">
                                    <User className="text-blue-600 w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900">
                                        Dr. {apt.doctor.first_name} {apt.doctor.last_name}
                                    </h3>
                                    <p className="text-sm text-blue-600 font-medium">{apt.doctor.specialization}</p>
                                    <p className="text-sm text-gray-500 mt-1 flex items-center">
                                        <ClipboardList className="w-4 h-4 mr-1" />
                                        {apt.reason || 'No reason specified'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-col items-end border-t md:border-t-0 pt-4 md:pt-0">
                                <div className="flex items-center text-gray-700 font-medium">
                                    <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                                    {new Date(apt.appointment_time).toLocaleDateString('en-US', {
                                        weekday: 'long',
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })}
                                </div>
                                <div className="flex items-center text-gray-500 text-sm mt-1">
                                    <Clock className="w-4 h-4 mr-2 text-gray-400" />
                                    {new Date(apt.appointment_time).toLocaleTimeString('en-US', {
                                        hour: '2-digit',
                                        minute: '2-digit'
                                    })}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AppointmentList;
