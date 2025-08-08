
import React, { useState } from 'react';
import { getVisaInfo } from '../services/geminiService';
import { VisaInfo } from '../types';
import { COUNTRIES, VISA_PURPOSES } from '../constants';
import { useAuth } from '../contexts/AuthContext';
import Sources from './Sources';

interface ChatProps {
    onVisaInfoGenerated: (info: VisaInfo) => void;
}

const FaqItem = ({ question, answer }: { question: string, answer: string }) => {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <div className="border-b border-gray-200 py-4">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex justify-between items-center text-left font-bold text-gray-800 hover:text-blue-600 transition-colors"
                aria-expanded={isOpen}
            >
                <span className="flex-1 pr-2">{question}</span>
                <svg
                    className={`w-5 h-5 transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>
            {isOpen && <div className="mt-3 text-gray-600 prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: answer }} />}
        </div>
    );
};

const Chat = ({ onVisaInfoGenerated }: ChatProps) => {
    const [nationality, setNationality] = useState('');
    const [destination, setDestination] = useState('');
    const [purpose, setPurpose] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<VisaInfo | null>(null);
    const [activeTab, setActiveTab] = useState('requirements');
    const { user, deductCredit } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setResult(null);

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
            setResult(info);
            setActiveTab('requirements');
            if (user?.role === 'standard') {
                deductCredit();
            }
        } catch (err: any) {
            setError(err.message || 'An unexpected error occurred.');
        } finally {
            setLoading(false);
        }
    };
    
    const handleGenerateChecklist = () => {
        if (result) {
            onVisaInfoGenerated(result);
        }
    };

    const TabButton = ({ tabName, label }) => (
        <button
            onClick={() => setActiveTab(tabName)}
            className={`px-4 py-3 text-sm font-bold rounded-t-lg transition-colors duration-200 focus:outline-none ${
                activeTab === tabName
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-500 hover:text-blue-600'
            }`}
        >
            {label}
        </button>
    );

    return (
        <div className="max-w-4xl mx-auto p-4 sm:p-6 bg-white rounded-2xl shadow-2xl">
            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Visa Information Assistant</h1>
                <p className="text-gray-500 mt-2">Let's find out what you need for your trip.</p>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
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
                        {loading ? 'Searching...' : 'Get Visa Info'}
                    </button>
                </div>
            </form>

            {error && <div className="text-center text-red-500 bg-red-100 p-3 rounded-lg">{error}</div>}

            {loading && (
                <div className="text-center p-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Analyzing visa requirements with Google Search...</p>
                </div>
            )}
            
            {result && (
                <div className="mt-8 p-4 sm:p-6 bg-gray-50 rounded-2xl animate-fade-in">
                    <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Visa Guide for {result.destination}</h2>
                    
                    <div className="p-6 bg-white rounded-xl shadow-md mb-6">
                        <h3 className="text-xl font-bold text-gray-700 mb-4">At a Glance</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                            <div className="p-4 rounded-lg bg-green-50 border border-green-200">
                                <h4 className="font-bold text-green-800">Visa-Free Travel</h4>
                                <p className="text-green-700 mt-1">{result.visaExemption || "Not applicable"}</p>
                            </div>
                             <div className={`p-4 rounded-lg ${result.eVisaAvailable ? 'bg-blue-50 border-blue-200' : 'bg-gray-100 border-gray-200'}`}>
                                <h4 className={`font-bold ${result.eVisaAvailable ? 'text-blue-800' : 'text-gray-600'}`}>E-Visa</h4>
                                <p className={`mt-1 ${result.eVisaAvailable ? 'text-blue-700 font-bold' : 'text-gray-500'}`}>{result.eVisaAvailable ? "Available" : "Not Available"}</p>
                            </div>
                            <div className={`p-4 rounded-lg ${result.visaOnArrivalAvailable ? 'bg-blue-50 border-blue-200' : 'bg-gray-100 border-gray-200'}`}>
                                <h4 className={`font-bold ${result.visaOnArrivalAvailable ? 'text-blue-800' : 'text-gray-600'}`}>Visa on Arrival</h4>
                                <p className={`mt-1 ${result.visaOnArrivalAvailable ? 'text-blue-700 font-bold' : 'text-gray-500'}`}>{result.visaOnArrivalAvailable ? "Available" : "Not Available"}</p>
                            </div>
                        </div>
                        {result.eVisaDetails && ( <div className="mt-4 p-4 bg-blue-50 rounded-lg"><h5 className="font-bold text-blue-800">E-Visa Details:</h5><p className="text-blue-700 mt-1">{result.eVisaDetails}</p></div> )}
                        {result.visaOnArrivalDetails && ( <div className="mt-4 p-4 bg-blue-50 rounded-lg"><h5 className="font-bold text-blue-800">Visa on Arrival Details:</h5><p className="text-blue-700 mt-1">{result.visaOnArrivalDetails}</p></div> )}
                    </div>
                    
                    {result.visaType && result.visaType !== 'N/A' && (
                        <>
                            <div className="p-6 bg-white rounded-xl shadow-md mb-6">
                                <h3 className="text-xl font-bold text-gray-700 mb-4">Visa Details: <span className="text-blue-600 font-bold">{result.visaType}</span></h3>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="p-3 bg-gray-50 rounded-lg"><h4 className="font-bold text-gray-600 text-sm">Cost</h4><p className="font-bold text-gray-800">{result.cost}</p></div>
                                    <div className="p-3 bg-gray-50 rounded-lg"><h4 className="font-bold text-gray-600 text-sm">Processing</h4><p className="font-bold text-gray-800">{result.processingTime}</p></div>
                                    <div className="p-3 bg-gray-50 rounded-lg"><h4 className="font-bold text-gray-600 text-sm">Validity</h4><p className="font-bold text-gray-800">{result.visaValidity}</p></div>
                                    <div className="p-3 bg-gray-50 rounded-lg"><h4 className="font-bold text-gray-600 text-sm">Entries</h4><p className="font-bold text-gray-800">{result.allowedEntries}</p></div>
                                </div>
                            </div>

                            <div className="bg-white rounded-xl shadow-md">
                                <div className="border-b border-gray-200">
                                    <nav className="flex space-x-2 sm:space-x-4 px-4" aria-label="Tabs">
                                        <TabButton tabName="requirements" label="Documents" />
                                        <TabButton tabName="embassy" label="Embassy" />
                                        <TabButton tabName="tips" label="Tips" />
                                        <TabButton tabName="faqs" label="FAQs" />
                                    </nav>
                                </div>
                                <div className="p-6">
                                    {activeTab === 'requirements' && (
                                        <ul className="list-disc list-inside space-y-2 text-gray-700">
                                            {result.requirements.map((req, i) => <li key={i}>{req}</li>)}
                                        </ul>
                                    )}
                                    {activeTab === 'embassy' && (
                                        <div className="space-y-2">
                                            <p><strong>{result.embassyDetails.name}</strong></p>
                                            <p><strong>Address:</strong> {result.embassyDetails.address}</p>
                                            <p><strong>Phone:</strong> {result.embassyDetails.phone}</p>
                                            <p><strong>Email:</strong> {result.embassyDetails.email}</p>
                                            <p><strong>Website:</strong> <a href={result.embassyDetails.website} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">{result.embassyDetails.website}</a></p>
                                        </div>
                                    )}
                                    {activeTab === 'tips' && (
                                        <ul className="list-disc list-inside space-y-2 text-gray-700">
                                            {result.applicationTips.map((tip, i) => <li key={i}>{tip}</li>)}
                                        </ul>
                                    )}
                                    {activeTab === 'faqs' && (
                                        <div className="space-y-2">
                                            {result.faqs.map((faq, i) => <FaqItem key={i} question={faq.question} answer={faq.answer} />)}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </>
                    )}
                    <Sources sources={result.sources} />
                     <div className="text-center mt-8">
                        <button onClick={handleGenerateChecklist} className="bg-green-500 text-white font-bold py-3 px-8 rounded-lg hover:bg-green-600 transition-colors duration-300 shadow-lg">
                           Go to My Checklist
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Chat;
