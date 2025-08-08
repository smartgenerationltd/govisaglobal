
import React from 'react';

const resourcesList = [
    {
        title: "IATA Travel Centre",
        description: "Check passport, visa and health requirements for your destination.",
        link: "https://www.iatatravelcentre.com/",
        category: "Official Info"
    },
    {
        title: "U.S. Department of State - Travel Advisories",
        description: "Official source for travel advisories and international travel safety information.",
        link: "https://travel.state.gov/content/travel/en/traveladvisories/traveladvisories.html/",
        category: "Safety"
    },
    {
        title: "Schengen Visa Information",
        description: "The official source for information about the Schengen visa for traveling in Europe.",
        link: "https://www.schengenvisainfo.com/",
        category: "Regional"
    },
    {
        title: "CDC - Travelers' Health",
        description: "Health information for international travel from the Centers for Disease Control and Prevention.",
        link: "https://wwwnc.cdc.gov/travel",
        category: "Health"
    },
    {
        title: "VisaGuide.World",
        description: "A comprehensive guide with news and information about visa policies for all world countries.",
        link: "https://www.visaguide.world/",
        category: "Visa Info"
    },
    {
        title: "How to Ace Your Visa Interview",
        description: "Tips and common questions to help you prepare for your visa interview.",
        link: "https://www.visaguide.world/tips/visa-interview-questions-and-answers/",
        category: "Visa Tips"
    },
    {
        title: "Summary of a Typical Web Stack",
        description: "An overview of a typical web stack: Frontend (React + Tailwind CSS), Backend (Node.js + Express), Database (MongoDB or PostgreSQL), API Comm. (REST or GraphQL), and Hosting (Vercel + Render).",
        link: "https://www.freecodecamp.org/news/what-is-a-web-stack/",
        category: "Tech Insight"
    }
];

const ResourceCard = ({ title, description, link, category }: { title: string, description: string, link: string, category: string }) => (
    <a href={link} target="_blank" rel="noopener noreferrer" className="block bg-white p-6 rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
        <div className="flex justify-between items-center mb-2">
            <h3 className="text-lg font-bold text-gray-800 hover:text-blue-600">{title}</h3>
            <span className="text-xs font-bold bg-blue-100 text-blue-800 px-2 py-1 rounded-full">{category}</span>
        </div>
        <p className="text-gray-600">{description}</p>
    </a>
);


const Resources = () => {
    return (
        <div className="max-w-5xl mx-auto">
            <div className="text-left mb-10">
                <h1 className="text-4xl font-bold text-gray-800">Helpful Resources</h1>
                <p className="text-gray-500 mt-2">Useful links and articles to help you prepare for your travels.</p>
            </div>
            <div className="grid md:grid-cols-1 lg:grid-cols-2 gap-8">
                {resourcesList.map(resource => (
                    <ResourceCard key={resource.title} {...resource} />
                ))}
            </div>
        </div>
    );
};

export default Resources;