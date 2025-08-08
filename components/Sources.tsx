import React from 'react';
import { Source } from '../types';

interface SourcesProps {
    sources?: Source[];
}

const Sources = ({ sources }: SourcesProps) => {
    if (!sources || sources.length === 0) {
        return null;
    }

    return (
        <div className="mt-6 p-4 bg-gray-100 rounded-lg">
            <h4 className="text-sm font-bold text-gray-600 mb-3">Information Sources from Google Search:</h4>
            <ul className="space-y-2">
                {sources.map((source, index) => (
                    <li key={index} className="text-sm">
                        <a 
                            href={source.uri} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="text-blue-600 hover:underline break-words"
                            title={source.uri}
                        >
                            {index + 1}. {source.title || source.uri}
                        </a>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default Sources;
