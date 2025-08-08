import { VisaInfo } from '../types';

export const getVisaInfo = async (nationality: string, destination: string, purpose: string): Promise<VisaInfo> => {
  try {
    const response = await fetch('/api/visa-info', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ nationality, destination, purpose }),
    });

    const data = await response.json();

    if (!response.ok) {
      // Use the error message from the API if available, otherwise provide a fallback.
      throw new Error(data.message || 'An error occurred while fetching visa information.');
    }

    // The backend API returns the structured JSON data directly.
    return data as VisaInfo;
  } catch (error: any) {
    console.error("Error fetching visa information:", error);
    // Re-throw a user-friendly error to be displayed in the component.
    throw new Error(error.message || 'Failed to connect to the visa information service. Please try again later.');
  }
};
