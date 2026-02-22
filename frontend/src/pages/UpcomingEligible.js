import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaCalendarAlt, FaClock, FaTint } from 'react-icons/fa';
import { format, differenceInDays } from 'date-fns';

const UpcomingEligible = () => {
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUpcomingEligible();
  }, []);

  const fetchUpcomingEligible = async () => {
    try {
      const response = await axios.get('/donors/upcoming-eligible');
      setDonors(response.data);
    } catch (error) {
      console.error('Failed to fetch upcoming eligible donors:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateEligibleDate = (lastDonationDate) => {
    const date = new Date(lastDonationDate);
    date.setDate(date.getDate() + 90);
    return date;
  };

  const getDaysUntilEligible = (eligibleDate) => {
    return differenceInDays(eligibleDate, new Date());
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-yellow-600 shadow">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-white flex items-center">
            <FaClock className="mr-3" />
            Upcoming Eligible Donors
          </h1>
          <p className="text-yellow-100 mt-2">
            Donors who will become eligible in the next 7 days
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="bg-white p-6 rounded-lg shadow mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {donors.map((donor) => {
              const eligibleDate = calculateEligibleDate(donor.lastDonationDate);
              const daysUntil = getDaysUntilEligible(eligibleDate);
              
              return (
                <div key={donor._id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-semibold text-lg">{donor.name}</h3>
                      <p className="text-sm text-gray-500">ID: {donor.donorId}</p>
                    </div>
                    <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-sm">
                      {donor.bloodGroup}
                    </span>
                  </div>
                  
                  <div className="space-y-2 mb-3">
                    <div className="flex items-center text-sm">
                      <FaCalendarAlt className="mr-2 text-yellow-500" />
                      <span className="text-gray-600">Last Donation: </span>
                      <span className="ml-1 font-medium">
                        {format(new Date(donor.lastDonationDate), 'dd MMM yyyy')}
                      </span>
                    </div>
                    
                    <div className="flex items-center text-sm">
                      <FaClock className="mr-2 text-yellow-500" />
                      <span className="text-gray-600">Eligible on: </span>
                      <span className="ml-1 font-medium">
                        {format(eligibleDate, 'dd MMM yyyy')}
                      </span>
                    </div>
                    
                    <div className="mt-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        {daysUntil === 0 
                          ? 'Eligible today!' 
                          : daysUntil === 1 
                          ? 'Eligible tomorrow' 
                          : `Eligible in ${daysUntil} days`}
                      </span>
                    </div>
                  </div>
                  
                  <div className="text-sm text-gray-500">
                    Contact: {donor.contactNumber}
                  </div>
                </div>
              );
            })}
          </div>

          {donors.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">No upcoming eligible donors in the next 7 days</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default UpcomingEligible;