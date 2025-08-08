
import React from 'react';
import { ArrowRightIcon } from './Icons';

interface HomeProps {
    onGetStarted: () => void;
}

const FeatureCard = ({ title, description, icon }: { title: string, description: string, icon: React.ReactNode }) => (
    <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
        <div className="text-blue-500 mb-4">{icon}</div>
        <h3 className="text-lg font-bold text-gray-800 mb-2">{title}</h3>
        <p className="text-gray-600">{description}</p>
    </div>
);

const Home = ({ onGetStarted }: HomeProps) => {
    return (
        <div className="min-h-full p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <div className="text-center bg-white rounded-lg shadow-lg p-12 mb-12" style={{backgroundImage: "url('https://picsum.photos/1200/400?grayscale&blur=2')"}}>
                    <div className="relative z-10 bg-white bg-opacity-70 p-8 rounded-lg">
                        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight">
                            Your Global Visa Guide
                        </h1>
                        <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-600">
                            Navigate international travel with ease. Get instant, accurate visa information for any country.
                        </p>
                        <button
                            onClick={onGetStarted}
                            className="mt-8 inline-flex items-center justify-center px-8 py-4 border border-transparent text-base font-bold rounded-full text-white bg-blue-600 hover:bg-blue-700 transition-transform transform hover:scale-105"
                        >
                            Ask Visa Questions Now <ArrowRightIcon/>
                        </button>
                    </div>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                   <FeatureCard 
                        title="Smart Q&A"
                        description="Ask our AI assistant for visa requirements, processing times, and costs. Simple questions, clear answers."
                        icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>}
                   />
                   <FeatureCard 
                        title="Personalized Checklists"
                        description="Generate a step-by-step checklist tailored to your specific visa application. Never miss a document."
                        icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                   />
                   <FeatureCard 
                        title="Embassy Locator"
                        description="Quickly find contact information and locations for embassies and consulates worldwide."
                        icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
                   />
                </div>
            </div>
        </div>
    );
};

export default Home;