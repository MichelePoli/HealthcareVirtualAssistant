import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, Clock, User, ClipboardList, Trash2, Loader2, Edit2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface Appointment {
    id: number;
    appointment_time: string;
    reason: string;
    status: string;
    doctor: {
        first_name: string;
        last_name: string;
        specialization: string;
    };
}

const AppointmentList: React.FC = () => {
    const { user } = useAuth();
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);
    const [cancellingId, setCancellingId] = useState<number | null>(null);

    /**
     * Fetches the current patient's appointments from the backend API.
     */
    const fetchAppointments = async () => {
        if (!user?.id) return;
        try {
            const response = await axios.get(`http://localhost:5001/api/appointments/patient/${user.id}`);
            setAppointments(response.data);
        } catch (error) {
            console.error("Error fetching appointments:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAppointments();
    }, [user?.id]);

    /**
     * Deletes an appointment and updates the local state.
     * The backend will also restore the doctor's time slot.
     */
    const handleCancel = async (id: number) => {
        if (!window.confirm("Are you sure you want to cancel this appointment? The doctor's slot will be restored.")) return;

        setCancellingId(id);
        try {
            // Using axios.delete to notify the server to remove the resource
            await axios.delete(`http://localhost:5001/api/appointments/${id}`);
            // Optimistic UI update: remove from list without full refresh
            setAppointments(prev => prev.filter(a => a.id !== id));
            alert("Appointment cancelled successfully.");
        } catch (error) {
            console.error("Error cancelling appointment:", error);
            alert("Failed to cancel appointment. Please try again.");
        } finally {
            setCancellingId(null);
        }
    };

    /**
     * Updates the 'reason' field for an existing appointment.
     */
    const handleEditReason = async (id: number, currentReason: string) => {
        const newReason = window.prompt("Update the reason for your appointment:", currentReason);
        if (newReason === null || newReason === currentReason) return;

        try {
            // axios.put is standard for updating existing resources
            await axios.put(`http://localhost:5001/api/appointments/${id}`, { reason: newReason });
            setAppointments(prev => prev.map(a => a.id === id ? { ...a, reason: newReason } : a));
            alert("Appointment updated successfully.");
        } catch (error) {
            console.error("Error updating appointment:", error);
            alert("Failed to update appointment.");
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-500">
        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-blue-500" />
        Loading your appointments...
    </div>;

    return (
        <div className="max-w-4xl mx-auto p-6">
            <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center justify-between">
                <div className="flex items-center">
                    <Calendar className="mr-2 text-blue-600" />
                    My Appointments
                </div>
                <span className="text-sm font-normal text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                    {appointments.length} Booked
                </span>
            </h2>

            {appointments.length === 0 ? (
                <div className="bg-white p-8 rounded-xl shadow-md text-center border border-gray-100">
                    <ClipboardList className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">You have no appointments yet.</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {appointments.map((apt) => (
                        <div key={apt.id} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between hover:shadow-md transition-shadow group">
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

                            <div className="flex flex-col md:flex-row items-end md:items-center space-y-4 md:space-y-0 md:space-x-4 border-t md:border-t-0 pt-4 md:pt-0">
                                <div className="text-right">
                                    <div className="flex items-center text-gray-700 font-medium justify-end">
                                        <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                                        {new Date(apt.appointment_time).toLocaleDateString('en-US', {
                                            weekday: 'short',
                                            month: 'short',
                                            day: 'numeric',
                                            year: 'numeric'
                                        })}
                                    </div>
                                    <div className="flex items-center text-gray-500 text-sm mt-1 justify-end">
                                        <Clock className="w-4 h-4 mr-2 text-gray-400" />
                                        {new Date(apt.appointment_time).toLocaleTimeString('en-US', {
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </div>
                                </div>

                                <div className="flex items-center space-x-2">
                                    <button
                                        onClick={() => handleEditReason(apt.id, apt.reason)}
                                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex items-center space-x-1 text-sm border border-transparent hover:border-blue-100"
                                        title="Edit Reason"
                                    >
                                        <Edit2 className="w-5 h-5" />
                                        <span className="md:hidden lg:inline">Edit</span>
                                    </button>

                                    <button
                                        onClick={() => handleCancel(apt.id)}
                                        disabled={cancellingId === apt.id}
                                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors flex items-center space-x-1 text-sm border border-transparent hover:border-red-100"
                                        title="Cancel Appointment"
                                    >
                                        {cancellingId === apt.id ? (
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                        ) : (
                                            <>
                                                <Trash2 className="w-5 h-5" />
                                                <span className="md:hidden lg:inline">Cancel</span>
                                            </>
                                        )}
                                    </button>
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
