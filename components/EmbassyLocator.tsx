
import React, { useState } from 'react';
import { getVisaInfo } from '../services/geminiService';
import { VisaInfo } from '../types';
import { COUNTRIES } from '../constants';
import { useAuth } from '../contexts/AuthContext';

const EmbassyLocator = () => {
    // nationality: The country where the embassy is physically located.
    // destination: The country the embassy represents.
    const [nationality, setNationality] = useState('');
    const [destination, setDestination] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<VisaInfo['embassyDetails'] | null>(null);
    const { user, deductCredit } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setResult(null);
        
        if (!nationality || !destination) {
            setError('Please select both your location and the embassy country.');
            return;
        }
        if (nationality === destination) {
            setError('The countries cannot be the same.');
            return;
        }
        
        if (user?.role === 'standard' && (user.credits ?? 0) <= 0) {
            setError("You've run out of credits. Upgrade to Premium in the sidebar for unlimited queries.");
            return;
        }

        setLoading(true);
        try {
            // Reusing getVisaInfo. It finds the embassy of `destination` in the country of `nationality`.
            const info = await getVisaInfo(nationality, destination, 'General Inquiry');
            if (info && info.embassyDetails && info.embassyDetails.name && info.embassyDetails.name !== 'N/A') {
                setResult(info.embassyDetails);
                if (user?.role === 'standard') {
                    deductCredit();
                }
            } else {
                setError(`Could not find details for an embassy of ${destination} in ${nationality}. It may be located in a neighboring country or might not have a diplomatic presence.`);
            }
        } catch (err: any) {
            setError(err.message || 'An unexpected error occurred.');
        } finally {
            setLoading(false);
        }
    };
    
    const ResultCard = ({ details }: { details: VisaInfo['embassyDetails'] }) => (
        <div className="mt-8 p-6 bg-white border border-gray-200 rounded-lg shadow-md animate-fade-in">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">{details.name}</h3>
            <div className="space-y-3 text-gray-700">
                <p>
                    <strong className="font-bold text-gray-600">Address:</strong> 
                    <span className="ml-2">{details.address || 'Not available'}</span>
                </p>
                <p>
                    <strong className="font-bold text-gray-600">Phone:</strong>
                    <span className="ml-2">{details.phone || 'Not available'}</span>
                </p>
                <p>
                    <strong className="font-bold text-gray-600">Email:</strong>
                    <span className="ml-2">{details.email || 'Not available'}</span>
                </p>
                <p>
                    <strong className="font-bold text-gray-600">Website:</strong>
                    {details.website && details.website !== 'N/A' && details.website.trim() !== '' ? (
                         <a href={details.website} target="_blank" rel="noopener noreferrer" className="ml-2 text-blue-600 hover:underline">
                            {details.website}
                         </a>
                    ) : (
                        <span className="ml-2">Not available</span>
                    )}
                </p>
            </div>
        </div>
    );

    return (
        <div className="max-w-5xl mx-auto bg-white p-6 sm:p-8 rounded-xl shadow-lg">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Embassy Locator</h1>
            <p className="text-gray-500 mb-6">Find contact details for embassies and consulates worldwide.</p>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end mb-6 p-6 bg-gray-50 rounded-lg border">
                 <div className="md:col-span-1">
                    <label htmlFor="nationality-select" className="block text-sm font-bold text-gray-700 mb-1">Country you are in</label>
                    <select
                        id="nationality-select"
                        value={nationality}
                        onChange={(e) => setNationality(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">Select Country</option>
                        {COUNTRIES.map(c => <option key={`nat-${c.code}`} value={c.name}>{c.name}</option>)}
                    </select>
                </div>
                <div className="md:col-span-1">
                    <label htmlFor="destination-select" className="block text-sm font-bold text-gray-700 mb-1">Embassy of</label>
                    <select
                        id="destination-select"
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">Select Country</option>
                        {COUNTRIES.map(c => <option key={`dest-${c.code}`} value={c.name}>{c.name}</option>)}
                    </select>
                </div>
                 <div className="md:col-span-1">
                     <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-blue-700 disabled:bg-blue-300 transition-all duration-300 shadow-lg">
                        {loading ? 'Searching...' : 'Find Embassy'}
                    </button>
                </div>
            </form>

            {error && <div className="text-center text-red-500 bg-red-100 p-3 rounded-lg my-4">{error}</div>}
            
            {loading && (
                <div className="text-center p-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Searching for embassy details...</p>
                </div>
            )}

            {result && <ResultCard details={result} />}
        </div>
    );
};

export default EmbassyLocator;