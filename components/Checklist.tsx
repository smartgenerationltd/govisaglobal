
import React, { useState, useEffect } from 'react';
import { VisaInfo, ChecklistItem } from '../types';
import { getVisaInfo } from '../services/geminiService';
import { COUNTRIES, VISA_PURPOSES } from '../constants';
import { useAuth } from '../contexts/AuthContext';


interface ChecklistProps {
    visaInfo: VisaInfo | null;
}

const Checklist = ({ visaInfo: propVisaInfo }: ChecklistProps) => {
    // Local state for the form
    const [nationality, setNationality] = useState('');
    const [destination, setDestination] = useState('');
    const [purpose, setPurpose] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { user, deductCredit } = useAuth();

    // State for the data and checklist itself
    const [visaInfo, setVisaInfo] = useState<VisaInfo | null>(propVisaInfo);
    const [checklist, setChecklist] = useState<ChecklistItem[]>([]);

    useEffect(() => {
        // This will run when the component mounts with a prop,
        // or when the local form fetches new data.
        if (visaInfo && visaInfo.requirements) {
            const initialChecklist = visaInfo.requirements.map((req, index) => ({
                id: index + 1,
                text: req,
                completed: false,
            }));
            setChecklist(initialChecklist);
        } else {
            setChecklist([]);
        }
    }, [visaInfo]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!nationality || !destination || !purpose) {
            setError('Please fill in all fields.');
            return;
        }

        if (user?.role === 'standard' && (user.credits ?? 0) <= 0) {
            setError("You've run out of credits. Upgrade to Premium in the sidebar for unlimited queries.");
            return;
        }

        setLoading(true);
        try {
            const info = await getVisaInfo(nationality, destination, purpose);
            setVisaInfo(info);
            if (user?.role === 'standard') {
                deductCredit();
            }
        } catch (err: any) {
            setError(err.message || 'An unexpected error occurred.');
        } finally {
            setLoading(false);
        }
    };
    
    const handleReset = () => {
        setVisaInfo(null);
        setNationality('');
        setDestination('');
        setPurpose('');
        setError(null);
    };

    const handleToggle = (id: number) => {
        setChecklist(prev =>
            prev.map(item =>
                item.id === id ? { ...item, completed: !item.completed } : item
            )
        );
    };

    const handlePrint = () => {
        window.print();
    };
    
    const completedCount = checklist.filter(item => item.completed).length;
    const totalCount = checklist.length;
    const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

    if (!visaInfo) {
        return (
            <div className="max-w-4xl mx-auto bg-white p-6 sm:p-8 rounded-xl shadow-lg">
                <h1 className="text-3xl font-bold text-gray-800 mb-2">Create Your Visa Checklist</h1>
                <p className="text-gray-500 mb-6">Tell us about your trip to generate a personalized document checklist.</p>
                
                 <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 p-6 bg-gray-50 rounded-lg border">
                    <div>
                        <label htmlFor="nationality" className="block text-sm font-bold text-gray-700 mb-1">Your Nationality</label>
                        <select id="nationality" value={nationality} onChange={e => setNationality(e.target.value)} className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500">
                            <option value="">Select Nationality</option>
                            {COUNTRIES.map(c => <option key={c.code} value={c.name}>{c.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="destination" className="block text-sm font-bold text-gray-700 mb-1">Destination Country</label>
                        <select id="destination" value={destination} onChange={e => setDestination(e.target.value)} className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500">
                            <option value="">Select Destination</option>
                            {COUNTRIES.map(c => <option key={c.code} value={c.name}>{c.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="purpose" className="block text-sm font-bold text-gray-700 mb-1">Purpose of Trip</label>
                        <select id="purpose" value={purpose} onChange={e => setPurpose(e.target.value)} className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500">
                            <option value="">Select Purpose</option>
                            {VISA_PURPOSES.map(p => <option key={p} value={p}>{p}</option>)}
                        </select>
                    </div>
                    <div className="md:col-span-3 text-center">
                        <button type="submit" disabled={loading} className="w-full md:w-auto bg-blue-600 text-white font-bold py-3 px-12 rounded-lg hover:bg-blue-700 disabled:bg-blue-300 transition-all duration-300 transform hover:scale-105 shadow-lg">
                            {loading ? 'Generating...' : 'Create Checklist'}
                        </button>
                    </div>
                </form>

                {error && <div className="text-center text-red-500 bg-red-100 p-3 rounded-lg">{error}</div>}

                {loading && (
                    <div className="text-center p-8">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                        <p className="mt-4 text-gray-600">Finding your required documents...</p>
                    </div>
                )}
            </div>
        )
    }
    
    if (totalCount === 0) {
        return (
             <div className="max-w-4xl mx-auto bg-white p-4 sm:p-8 rounded-xl shadow-2xl">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">Visa Application Checklist</h1>
                        <p className="text-gray-600 mt-1">For <strong>{visaInfo.nationality}</strong> citizen traveling to <strong>{visaInfo.destination}</strong>.</p>
                    </div>
                     <button
                        onClick={handleReset}
                        className="no-print bg-gray-200 text-gray-700 font-bold py-2 px-5 rounded-lg hover:bg-gray-300 transition-colors flex items-center gap-2"
                    >
                        Create New Checklist
                    </button>
                </div>
                <div className="text-center p-10 bg-green-100 text-green-800 rounded-lg">
                    <h2 className="text-2xl font-bold">No Documents Required</h2>
                    <p className="mt-4">
                        {visaInfo.visaExemption 
                            ? `Based on the information provided, you can travel visa-free. ${visaInfo.visaExemption}`
                            : 'No specific document requirements were generated for your trip.'}
                    </p>
                    <p className="mt-2 text-sm">Please always double-check with official sources before traveling.</p>
                </div>
            </div>
        )
    }

    return (
        <div className="max-w-4xl mx-auto bg-white p-4 sm:p-8 rounded-xl shadow-2xl printable-area">
            <style>
                {`
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    .printable-area, .printable-area * {
                        visibility: visible;
                    }
                    .printable-area {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                        padding: 20px;
                        margin: 0;
                        box-shadow: none;
                        border: none;
                    }
                    .no-print {
                        display: none;
                    }
                    .checklist-item-print {
                        page-break-inside: avoid;
                        border: 1px solid #eee;
                    }
                    .checklist-item-print input[type="checkbox"] {
                       display: none;
                    }
                    .checklist-item-print .checkbox-print-view {
                        display: inline-block;
                        width: 16px;
                        height: 16px;
                        margin-right: 12px;
                        border: 1px solid #333;
                        vertical-align: middle;
                    }
                    .checklist-item-print .checkbox-print-view.checked {
                        background-color: #333;
                        position: relative;
                    }
                    .checklist-item-print .checkbox-print-view.checked::after {
                        content: '✔';
                        color: white;
                        position: absolute;
                        top: 50%;
                        left: 50%;
                        transform: translate(-50%, -50%);
                        font-size: 12px;
                    }
                    .line-through {
                        text-decoration: none !important;
                    }
                }
                `}
            </style>

            <div className="flex justify-between items-start mb-6 flex-wrap gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Visa Application Checklist</h1>
                    <p className="text-gray-600 mt-1">For <strong>{visaInfo.nationality}</strong> citizen traveling to <strong>{visaInfo.destination}</strong>.</p>
                </div>
                 <div className="flex gap-2 no-print">
                     <button
                        onClick={handleReset}
                        className="bg-gray-200 text-gray-700 font-bold py-2 px-5 rounded-lg hover:bg-gray-300 transition-colors flex items-center gap-2"
                    >
                       New Checklist
                    </button>
                    <button
                        onClick={handlePrint}
                        className="bg-blue-600 text-white font-bold py-2 px-5 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                        Print
                    </button>
                </div>
            </div>

            <div className="mb-6 no-print">
                <div className="flex justify-between items-center mb-2">
                     <span className="text-sm font-bold text-gray-700">Progress</span>
                     <span className="text-sm font-bold text-blue-700">{completedCount} of {totalCount} completed</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${progress}%`, transition: 'width 0.5s ease-in-out' }}></div>
                </div>
            </div>

            <div className="space-y-4">
                {checklist.map((item) => (
                    <div key={item.id} className="checklist-item-print flex items-center bg-gray-50 p-4 rounded-lg border border-gray-200 hover:border-blue-300 transition-all">
                        <span className={`checkbox-print-view ${item.completed ? 'checked' : ''}`}></span>
                        <input
                            type="checkbox"
                            id={`item-${item.id}`}
                            checked={item.completed}
                            onChange={() => handleToggle(item.id)}
                            className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer no-print"
                        />
                        <label
                            htmlFor={`item-${item.id}`}
                            className={`ml-4 text-gray-800 flex-1 cursor-pointer ${item.completed ? 'line-through text-gray-500' : ''}`}
                        >
                            {item.text}
                        </label>
                    </div>
                ))}
            </div>

            {totalCount > 0 && completedCount === totalCount && (
                 <div className="mt-8 text-center p-4 bg-green-100 text-green-800 rounded-lg no-print">
                    <p className="font-bold">All done! You are ready to submit your application.</p>
                </div>
            )}
        </div>
    );
};

export default Checklist;