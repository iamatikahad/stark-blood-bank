import React, { useState } from 'react';
import axios from 'axios';
import { FaSearch, FaPhone, FaMapMarkerAlt, FaTint } from 'react-icons/fa';
import toast from 'react-hot-toast';

const EmergencySearch = () => {
  const [bloodGroup, setBloodGroup] = useState('');
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const handleSearch = async () => {
    if (!bloodGroup) {
      toast.error('Please select a blood group');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get(`/donors/emergency?bloodGroup=${bloodGroup}`);
      setDonors(response.data);
      setSearched(true);
      
      if (response.data.length === 0) {
        toast.error('No eligible donors found for this blood group');
      } else {
        toast.success(`Found ${response.data.length} eligible donors`);
      }
    } catch (error) {
      toast.error('Failed to search donors');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-red-600 shadow">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-white flex items-center">
            <FaSearch className="mr-3" />
            Emergency Donor Search
          </h1>
          <p className="text-red-100 mt-2">
            Find eligible donors instantly based on 90-day rule
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Search Section */}
        <div className="bg-white p-6 rounded-lg shadow mb-8">
          <div className="flex flex-col md:flex-row gap-4 items-end">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Blood Group
              </label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500 text-lg"
              >
                <option value="">Choose blood group...</option>
                {bloodGroups.map(bg => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
            <button
              onClick={handleSearch}
              disabled={loading}
              className="bg-red-600 text-white px-8 py-3 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 text-lg font-semibold"
            >
              {loading ? 'Searching...' : 'Search Emergency Donors'}
            </button>
          </div>
        </div>

        {/* Results Section */}
        {searched && (
          <div>
            <h2 className="text-xl font-semibold mb-4">
              Eligible Donors ({donors.length})
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {donors.map((donor) => (
                <div key={donor._id} className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition-shadow">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-semibold">{donor.name}</h3>
                      <p className="text-sm text-gray-500">ID: {donor.donorId}</p>
                    </div>
                    <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-semibold">
                      {donor.bloodGroup}
                    </span>
                  </div>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-gray-600">
                      <FaPhone className="mr-2 text-red-500" />
                      <span>{donor.contactNumber}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <FaMapMarkerAlt className="mr-2 text-red-500" />
                      <span>{donor.address?.area || 'N/A'}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <FaTint className="mr-2 text-red-500" />
                      <span>
                        Last Donation: {donor.lastDonationDate 
                          ? new Date(donor.lastDonationDate).toLocaleDateString()
                          : 'Never'}
                      </span>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => window.location.href = `tel:${donor.contactNumber}`}
                    className="w-full bg-green-600 text-white py-2 rounded-md hover:bg-green-700 transition-colors flex items-center justify-center"
                  >
                    <FaPhone className="mr-2" /> Call Now
                  </button>
                </div>
              ))}
            </div>

            {donors.length === 0 && (
              <div className="text-center py-12 bg-white rounded-lg shadow">
                <p className="text-gray-500 text-lg">
                  No eligible donors found for blood group {bloodGroup}
                </p>
                <p className="text-sm text-gray-400 mt-2">
                  Try checking other blood groups or check back later
                </p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default EmergencySearch;