import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Link } from 'react-router-dom';
import {
  FaUsers,
  FaTint,
  FaHeartbeat,
  FaCalendarCheck,
  FaChartBar,
  FaUserMd,
  FaMapMarkerAlt,
  FaSearch
} from 'react-icons/fa';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentDonations, setRecentDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, donationsRes] = await Promise.all([
        axios.get('/admin/dashboard'),
        axios.get('/donations')
      ]);
      
      setStats(statsRes.data);
      setRecentDonations(donationsRes.data.slice(0, 5));
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  const bloodGroupChartData = {
    labels: stats?.bloodGroups?.map(bg => bg._id) || [],
    datasets: [
      {
        label: 'Number of Donors',
        data: stats?.bloodGroups?.map(bg => bg.count) || [],
        backgroundColor: 'rgba(239, 68, 68, 0.6)',
        borderColor: 'rgba(239, 68, 68, 1)',
        borderWidth: 1
      }
    ]
  };

  const statCards = [
    {
      title: 'Total Donors',
      value: stats?.totalDonors || 0,
      icon: FaUsers,
      color: 'bg-blue-500',
      link: '/admin/donors'
    },
    {
      title: 'Total Donations',
      value: stats?.totalDonations || 0,
      icon: FaTint,
      color: 'bg-red-500',
      link: '/admin/donations'
    },
    {
      title: 'Active Donors',
      value: stats?.activeDonors || 0,
      icon: FaHeartbeat,
      color: 'bg-green-500',
      link: '/admin/donors?status=active'
    },
    {
      title: "Today's Donations",
      value: stats?.todayDonations || 0,
      icon: FaCalendarCheck,
      color: 'bg-purple-500',
      link: '/admin/donations?today=true'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <div className="flex items-center space-x-4">
            <span className="text-gray-600">Welcome, {user?.name}</span>
            <Link
              to="/profile"
              className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
            >
              Profile
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Quick Actions */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            to="/admin/add-donor"
            className="bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow flex items-center"
          >
            <div className="bg-green-100 p-3 rounded-full">
              <FaUserMd className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold">Add Donor</h3>
              <p className="text-sm text-gray-500">Register new donor</p>
            </div>
          </Link>

          <Link
            to="/admin/emergency"
            className="bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow flex items-center"
          >
            <div className="bg-red-100 p-3 rounded-full">
              <FaSearch className="h-6 w-6 text-red-600" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold">Emergency Search</h3>
              <p className="text-sm text-gray-500">Find eligible donors</p>
            </div>
          </Link>

          <Link
            to="/admin/upcoming"
            className="bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow flex items-center"
          >
            <div className="bg-yellow-100 p-3 rounded-full">
              <FaCalendarCheck className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold">Upcoming Eligible</h3>
              <p className="text-sm text-gray-500">Next 7 days</p>
            </div>
          </Link>

          <Link
            to="/admin/reports"
            className="bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow flex items-center"
          >
            <div className="bg-purple-100 p-3 rounded-full">
              <FaChartBar className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold">Reports</h3>
              <p className="text-sm text-gray-500">Monthly statistics</p>
            </div>
          </Link>
        </div>

        {/* Statistics Cards */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((card, index) => (
            <Link
              key={index}
              to={card.link}
              className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow"
            >
              <div className="p-5">
                <div className="flex items-center">
                  <div className={`flex-shrink-0 ${card.color} rounded-md p-3`}>
                    <card.icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        {card.title}
                      </dt>
                      <dd className="text-lg font-semibold text-gray-900">
                        {card.value}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Blood Group Distribution */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Blood Group Distribution</h2>
            <Bar
              data={bloodGroupChartData}
              options={{
                responsive: true,
                plugins: {
                  legend: {
                    display: false
                  }
                }
              }}
            />
          </div>

          {/* Recent Donations */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Recent Donations</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Donor
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Blood Group
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Units
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {recentDonations.map((donation) => (
                    <tr key={donation._id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {donation.donor?.name}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                          {donation.donor?.bloodGroup}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(donation.donationDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {donation.bloodUnits}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 text-right">
              <Link
                to="/admin/donations"
                className="text-sm text-red-600 hover:text-red-500"
              >
                View all donations →
              </Link>
            </div>
          </div>
        </div>

        {/* Area-wise Donors */}
        <div className="mt-8 bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Quick Area Search</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {['Downtown', 'Uptown', 'North', 'South', 'East', 'West'].map((area) => (
              <Link
                key={area}
                to={`/admin/donors?area=${area}`}
                className="bg-gray-50 p-3 rounded-lg text-center hover:bg-red-50 hover:text-red-600 transition-colors"
              >
                <FaMapMarkerAlt className="h-5 w-5 mx-auto mb-1" />
                <span className="text-sm">{area}</span>
              </Link>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;