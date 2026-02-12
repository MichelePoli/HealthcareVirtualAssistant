import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { User, Mail, Stethoscope } from 'lucide-react';

interface Doctor {
    id: number;
    first_name: string;
    last_name: string;
    specialization: string;
    email: string;
    bio: string;
    available_slots: string[];
}

const DoctorList = () => {
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>([]);
    const [specializationFilter, setSpecializationFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchDoctors();
    }, []);

    useEffect(() => {
        if (specializationFilter) {
            setFilteredDoctors(
                doctors.filter(d => d.specialization.toLowerCase().includes(specializationFilter.toLowerCase()))
            );
        } else {
            setFilteredDoctors(doctors);
        }
    }, [specializationFilter, doctors]);

    const fetchDoctors = async () => {
        try {
            const response = await axios.get('http://localhost:5001/api/doctors');
            setDoctors(response.data);
            setFilteredDoctors(response.data);
        } catch (err) {
            setError('Unable to load doctors. Please try again later.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const specializations = Array.from(new Set(doctors.map(d => d.specialization)));

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Our Medical Staff</h1>

            <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Filter by Specialization
                </label>
                <select
                    value={specializationFilter}
                    onChange={(e) => setSpecializationFilter(e.target.value)}
                    className="w-full md:w-64 p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                    <option value="">All Specializations</option>
                    {specializations.map(spec => (
                        <option key={spec} value={spec}>{spec}</option>
                    ))}
                </select>
            </div>

            {loading && (
                <div className="text-center py-12">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            )}

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredDoctors.map(doctor => (
                    <div key={doctor.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                        <div className="flex items-center mb-4">
                            <div className="bg-blue-100 p-3 rounded-full">
                                <User className="w-8 h-8 text-blue-600" />
                            </div>
                            <div className="ml-4">
                                <h3 className="text-lg font-semibold text-gray-900">
                                    Dr. {doctor.first_name} {doctor.last_name}
                                </h3>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center text-gray-600">
                                <Stethoscope className="w-4 h-4 mr-2" />
                                <span className="text-sm font-medium text-blue-600">{doctor.specialization}</span>
                            </div>
                            <div className="flex items-center text-gray-600">
                                <Mail className="w-4 h-4 mr-2" />
                                <span className="text-sm">{doctor.email}</span>
                            </div>

                            {doctor.available_slots && doctor.available_slots.length > 0 && (
                                <div className="mt-4">
                                    <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">Available Slots (Next 5 Days)</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {doctor.available_slots.slice(0, 4).map((slot, i) => (
                                            <span key={i} className="px-2 py-1 bg-green-50 text-green-700 text-[10px] rounded border border-green-100 italic">
                                                {new Date(slot).toLocaleString('en-US', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        ))}
                                        {doctor.available_slots.length > 4 && (
                                            <span className="text-[10px] text-gray-400">+{doctor.available_slots.length - 4} more</span>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="mt-6">
                            <Link
                                to={`/book?doctor_id=${doctor.id}`}
                                className="w-full flex justify-center py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                            >
                                Book now
                            </Link>
                        </div>

                        {doctor.bio && (
                            <p className="mt-4 text-sm text-gray-600 line-clamp-3">{doctor.bio}</p>
                        )}
                    </div>
                ))}
            </div>

            {filteredDoctors.length === 0 && !loading && !error && (
                <div className="text-center py-12 text-gray-500">
                    No doctors found matching your criteria.
                </div>
            )}
        </div>
    );
};

export default DoctorList;
