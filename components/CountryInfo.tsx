

import React, { useState } from 'react';
import { getVisaInfo } from '../services/geminiService';
import { VisaInfo } from '../types';
import { COUNTRIES } from '../constants';
import { useAuth } from '../contexts/AuthContext';
import Sources from './Sources';

const CountryInfo = () => {
    const [nationality, setNationality] = useState('');
    const [destination, setDestination] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<VisaInfo | null>(null);
    const { user, deductCredit } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setResult(null);

        if (!nationality || !destination) {
            setError('Please select both nationality and destination.');
            return;
        }
        if (nationality === destination) {
            setError('Nationality and destination cannot be the same.');
            return;
        }

        if (user?.role === 'standard' && (user.credits ?? 0) <= 0) {
            setError("You've run out of credits. Upgrade to Premium in the sidebar for unlimited queries.");
            return;
        }

        setLoading(true);

        try {
            // We use 'Tourism' as a default, common purpose for this quick reference view
            const info = await getVisaInfo(nationality, destination, 'Tourism');
            setResult(info);
            if (user?.role === 'standard') {
                deductCredit();
            }
        } catch (err: any) {
            setError(err.message || 'An unexpected error occurred.');
        } finally {
            setLoading(false);
        }
    };

    const ResultCard = ({ label, value, className = '' }: { label: string, value: string | null, className?: string }) => {
        if (!value || value === 'N/A') return null;
        return (
            <div className={`bg-gray-50 p-4 rounded-lg border ${className}`}>
                <h4 className="text-sm font-bold text-gray-500 mb-1">{label}</h4>
                <p className="text-gray-800 font-bold">{value}</p>
            </div>
        );
    };

    return (
        <div className="max-w-5xl mx-auto bg-white p-6 sm:p-8 rounded-xl shadow-lg">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Quick Visa Check</h1>
            <p className="text-gray-500 mb-6">Get a quick overview of tourist visa requirements for any country.</p>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end mb-8 p-6 bg-gray-50 rounded-lg border">
                <div className="md:col-span-1">
                    <label htmlFor="nationality-select" className="block text-sm font-bold text-gray-700 mb-1">Your Nationality</label>
                    <select
                        id="nationality-select"
                        value={nationality}
                        onChange={(e) => setNationality(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">Select Nationality</option>
                        {COUNTRIES.map(c => <option key={`nat-${c.code}`} value={c.name}>{c.name}</option>)}
                    </select>
                </div>
                <div className="md:col-span-1">
                    <label htmlFor="destination-select" className="block text-sm font-bold text-gray-700 mb-1">Destination</label>
                    <select
                        id="destination-select"
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">Select Destination</option>
                        {COUNTRIES.map(c => <option key={`dest-${c.code}`} value={c.name}>{c.name}</option>)}
                    </select>
                </div>
                <div className="md:col-span-1">
                     <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-blue-700 disabled:bg-blue-300 transition-all duration-300 shadow-lg">
                        {loading ? 'Checking...' : 'Check Requirements'}
                    </button>
                </div>
            </form>

            {error && <div className="text-center text-red-500 bg-red-100 p-3 rounded-lg my-4">{error}</div>}
            
            {loading && (
                <div className="text-center p-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Fetching the latest visa rules with Google Search...</p>
                </div>
            )}

            {result && (
                <div className="mt-6 p-6 border border-gray-200 rounded-lg bg-gray-50/50 animate-fade-in">
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">
                        Visa Summary: <span className="text-blue-600 font-bold">{result.nationality}</span> to <span className="text-blue-600 font-bold">{result.destination}</span>
                    </h2>

                    {result.visaExemption && (
                         <div className="p-4 rounded-lg bg-green-100 border border-green-200 text-green-800 mb-6">
                            <h3 className="font-bold text-lg">✅ Visa-Free Travel</h3>
                            <p className="mt-1">{result.visaExemption}</p>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                           <h3 className="font-bold text-lg text-gray-700">Visa Options</h3>
                           <ResultCard label="E-Visa" value={result.eVisaAvailable ? `Available: ${result.eVisaDetails}` : "Not Available"} />
                           <ResultCard label="Visa on Arrival" value={result.visaOnArrivalAvailable ? `Available: ${result.visaOnArrivalDetails}` : "Not Available"} />
                           <h3 className="font-bold text-lg text-gray-700 mt-4">Visa Details</h3>
                           <ResultCard label="Likely Visa Type" value={result.visaType} />
                           <ResultCard label="Estimated Cost" value={result.cost} />
                           <ResultCard label="Processing Time" value={result.processingTime} />
                        </div>
                        
                        <div>
                            <h3 className="font-bold text-lg text-gray-700 mb-2">Key Document Requirements</h3>
                            {result.requirements && result.requirements.length > 0 ? (
                                <ul className="list-disc list-inside space-y-2 text-gray-700 bg-white p-4 rounded-lg border">
                                    {result.requirements.map((req, i) => (
                                        <li key={i}>{req}</li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-gray-600 bg-white p-4 rounded-lg border">No specific document requirements listed. This often applies to visa-free travel. Please verify with official sources.</p>
                            )}
                        </div>
                    </div>
                    <Sources sources={result.sources} />
                </div>
            )}
        </div>
    );
};

export default CountryInfo;
