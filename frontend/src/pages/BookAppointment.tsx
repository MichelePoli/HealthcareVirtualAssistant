import { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, Clock, User, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface Doctor {
    id: number;
    first_name: string;
    last_name: string;
    specialization: string;
    available_slots: string[];
}

const BookAppointment = () => {
    const { user } = useAuth();
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
    const [formData, setFormData] = useState({
        patient_id: user?.id || '',
        doctor_id: '',
        appointment_time: '',
        reason: ''
    });

    useEffect(() => {
        if (user?.id) {
            setFormData(prev => ({ ...prev, patient_id: user.id }));
        }
    }, [user?.id]);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchDoctors();
    }, []);

    const fetchDoctors = async () => {
        try {
            const response = await axios.get('http://localhost:5001/api/doctors');
            const docs = response.data;
            setDoctors(docs);

            // Check URL for doctor_id
            const params = new URLSearchParams(window.location.search);
            const docId = params.get('doctor_id');
            if (docId) {
                const found = docs.find((d: Doctor) => d.id === parseInt(docId));
                if (found) {
                    setSelectedDoctor(found);
                    setFormData(prev => ({ ...prev, doctor_id: docId }));
                }
            }
        } catch (err) {
            console.error('Error fetching doctors:', err);
        }
    };

    useEffect(() => {
        const found = doctors.find(d => d.id === parseInt(formData.doctor_id));
        setSelectedDoctor(found || null);
    }, [formData.doctor_id, doctors]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess(false);

        try {
            await axios.post('http://localhost:5001/api/appointments', formData);
            setSuccess(true);
            setFormData({
                patient_id: user?.id || '',
                doctor_id: '',
                appointment_time: '',
                reason: ''
            });
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to book appointment. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    return (
        <div className="max-w-2xl mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Book an Appointment</h1>

            <div className="bg-white rounded-lg shadow-md p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                            <User className="w-4 h-4 mr-2" />
                            Select Doctor
                        </label>
                        <select
                            name="doctor_id"
                            value={formData.doctor_id}
                            onChange={handleChange}
                            required
                            className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">Choose a doctor...</option>
                            {doctors.map(doctor => (
                                <option key={doctor.id} value={doctor.id}>
                                    Dr. {doctor.first_name} {doctor.last_name} - {doctor.specialization}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                            <Calendar className="w-4 h-4 mr-2" />
                            Appointment Date & Time
                        </label>
                        <input
                            type="datetime-local"
                            name="appointment_time"
                            value={formData.appointment_time}
                            onChange={handleChange}
                            required
                            className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 mb-3"
                        />

                        {selectedDoctor?.available_slots && selectedDoctor.available_slots.length > 0 && (
                            <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                                <h4 className="text-xs font-semibold text-blue-700 uppercase mb-2">Recommended Time Slots</h4>
                                <div className="flex flex-wrap gap-2">
                                    {selectedDoctor.available_slots
                                        .filter(slot => new Date(slot) > new Date())
                                        .slice(0, 8)
                                        .map((slot, i) => (
                                            <button
                                                key={i}
                                                type="button"
                                                onClick={() => setFormData(prev => ({ ...prev, appointment_time: slot.substring(0, 16) }))}
                                                className={`px-3 py-1 text-xs rounded border transition-colors ${formData.appointment_time.startsWith(slot.substring(0, 16))
                                                    ? 'bg-blue-600 text-white border-blue-600'
                                                    : 'bg-white text-blue-600 border-blue-200 hover:bg-blue-50'
                                                    }`}
                                            >
                                                {new Date(slot).toLocaleString('it-IT', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                                            </button>
                                        ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div>
                        <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                            <FileText className="w-4 h-4 mr-2" />
                            Reason for Visit
                        </label>
                        <textarea
                            name="reason"
                            value={formData.reason}
                            onChange={handleChange}
                            rows={4}
                            placeholder="Describe your symptoms or reason for appointment..."
                            className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center">
                            <AlertCircle className="w-5 h-5 mr-2" />
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center">
                            <CheckCircle className="w-5 h-5 mr-2" />
                            Appointment booked successfully!
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full py-3 px-4 rounded-lg text-white font-medium transition-colors ${loading
                            ? 'bg-gray-400 cursor-not-allowed'
                            : 'bg-blue-600 hover:bg-blue-700'
                            }`}
                    >
                        {loading ? (
                            <span className="flex items-center justify-center">
                                <Clock className="w-5 h-5 mr-2 animate-spin" />
                                Booking...
                            </span>
                        ) : (
                            'Book Appointment'
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default BookAppointment;
