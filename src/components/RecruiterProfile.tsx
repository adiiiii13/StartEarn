import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import { Building2, Mail, UserPlus, Users, User, Target, Plus, Edit, Trash2, Crown, Save, X, XCircle, MessageCircle } from 'lucide-react';
import { FriendProfileSummary, getFriends, getFriendProfilesByIds, subscribeToFriends } from '../lib/friendService';

const RecruiterProfile: React.FC = () => {
  const { user } = useAuth();
  const [activeSection, setActiveSection] = useState('company');
  const [isEditing, setIsEditing] = useState(false);
  const [showFriends, setShowFriends] = useState(false);
  const [friends, setFriends] = useState<FriendProfileSummary[]>([]);
  const [loadingFriends, setLoadingFriends] = useState(false);

  if (!user) return null;

  const sections = [
    { id: 'company', label: 'Company Details', icon: Building2 },
    { id: 'recruiter', label: 'Recruiter Details', icon: User },
    { id: 'hiring', label: 'Hiring Preferences', icon: Target },
    { id: 'team', label: 'Team Management', icon: Users },
  ];

  useEffect(() => {
    if (!user) return;
    let unsubscribe: undefined | (() => void);
    (async () => {
      setLoadingFriends(true);
      try {
        const list = await getFriends(user.id);
        setFriends(list);
      } catch (e) {
        console.error('Failed to load friends', e);
      } finally {
        setLoadingFriends(false);
      }
    })();
    unsubscribe = subscribeToFriends(user.id, async (ids) => {
      try {
        const profiles = await getFriendProfilesByIds(ids);
        setFriends(profiles);
      } catch (e) {
        console.error('Failed to refresh friends list', e);
      }
    });
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [user]);

  const renderCompanyDetailsSection = () => (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
        <Building2 className="w-5 h-5 mr-2"/>Company Details
      </h2> 
      {isEditing ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Company Name</label>
              <input type="text" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Enter company name" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Industry</label>
              <select className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                <option>Technology</option>
                <option>Finance</option>
                <option>Healthcare</option>
                <option>E-commerce</option>
                <option>Manufacturing</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Website URL</label>
              <input type="url" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="https://company.com" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Company Size</label>
              <select className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                <option>1-10 employees</option>
                <option>11-50 employees</option>
                <option>51-200 employees</option>
                <option>201-500 employees</option>
                <option>500+ employees</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Company Description</label>
            <textarea rows={4} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Tell us about your company..." />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Company Logo</label>
            <input type="file" accept="image/*" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            Save Company Details
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Company Name</p>
              <p className="font-medium">TechCorp Solutions</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Industry</p>
              <p className="font-medium">Technology</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Website</p>
              <p className="font-medium">techcorp.com</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Company Size</p>
              <p className="font-medium">51-200 employees</p>
            </div>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Description</p>
            <p className="font-medium">Leading technology company specializing in innovative software solutions for businesses worldwide.</p>
          </div>
        </div>
      )}
    </div>
  );

  const renderRecruiterDetailsSection = () => (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
        <User className="w-5 h-5 mr-2"/>Recruiter Details
      </h2>
      {isEditing ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
              <input type="text" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" value={user.full_name} readOnly />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input type="email" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" value={user.email} readOnly />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
              <input type="tel" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Enter phone number" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Job Title</label>
              <input type="text" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="e.g., HR Manager, Talent Acquisition" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
            <input type="text" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="e.g., Human Resources, Talent Acquisition" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Profile Picture</label>
            <input type="file" accept="image/*" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            Save Recruiter Details
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Full Name</p>
              <p className="font-medium">{user.full_name}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Email</p>
              <p className="font-medium">{user.email}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Phone</p>
              <p className="font-medium">+91 98765 43210</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Job Title</p>
              <p className="font-medium">Senior HR Manager</p>
            </div>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Department</p>
            <p className="font-medium">Human Resources</p>
          </div>
        </div>
      )}
    </div>
  );

  const renderHiringPreferencesSection = () => (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
        <Target className="w-5 h-5 mr-2"/>Hiring Preferences
      </h2>
      {isEditing ? (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Default Job Post Template</label>
            <textarea rows={4} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Enter your default job posting template..." />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Auto-expiry for Job Listings (days)</label>
              <input type="number" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="30" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Application Response Time (hours)</label>
              <input type="number" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus-border-transparent" placeholder="24" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email Templates</label>
            <div className="space-y-2">
              <div className="border border-gray-200 rounded-lg p-3">
                <h4 className="font-medium text-gray-900">Application Received</h4>
                <textarea rows={2} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent mt-2" placeholder="Thank you for your application..." />
              </div>
              <div className="border border-gray-200 rounded-lg p-3">
                <h4 className="font-medium text-gray-900">Interview Invitation</h4>
                <textarea rows={2} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent mt-2" placeholder="We would like to invite you for an interview..." />
              </div>
              <div className="border border-gray-200 rounded-lg p-3">
                <h4 className="font-medium text-gray-900">Rejection Letter</h4>
                <textarea rows={2} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent mt-2" placeholder="Thank you for your interest..." />
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Notification Settings</label>
            <div className="space-y-2">
              <label className="flex items-center">
                <input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" defaultChecked />
                <span className="ml-2 text-sm text-gray-700">Notify on new applications</span>
              </label>
              <label className="flex items-center">
                <input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" defaultChecked />
                <span className="ml-2 text-sm text-gray-700">Daily application summary</span>
              </label>
              <label className="flex items-center">
                <input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                <span className="ml-2 text-sm text-gray-700">Weekly hiring report</span>
              </label>
            </div>
          </div>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            Save Hiring Preferences
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Auto-expiry</p>
              <p className="font-medium">30 days</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Response Time</p>
              <p className="font-medium">24 hours</p>
            </div>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Default Template</p>
            <p className="font-medium">Standard job posting template with company branding</p>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Notifications</p>
            <p className="font-medium">New applications, Daily summary</p>
          </div>
        </div>
      )}
    </div>
  );

  const renderTeamSection = () => (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-900 flex items-center">
          <Users className="w-5 h-5 mr-2"/>Team Management
        </h2>
        {isEditing && (
          <button className="flex items-center px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
            <Plus className="w-4 h-4 mr-1" />
            Invite Team Member
          </button>
        )}
      </div>
      {isEditing ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
              <input type="email" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="colleague@company.com" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
              <select className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                <option>Admin</option>
                <option>HR Manager</option>
                <option>Recruiter</option>
                <option>Viewer</option>
              </select>
            </div>
            <div className="flex items-end">
              <button className="w-full px-4 py-2 bg-green-600 text_white rounded-lg hover:bg-green-700 flex items-center justify-center">
                <UserPlus className="w-4 h-4 mr-2" />
                Send Invite
              </button>
            </div>
          </div>
          
          <div className="border-t pt-4">
            <h3 className="font-semibold text-gray-900 mb-3">Current Team Members</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="ml-3">
                    <p className="font-medium text-gray-900">Sarah Johnson</p>
                    <p className="text-sm text-gray-600">sarah@company.com</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">Admin</span>
                  <button className="p-1 text-blue-600 hover:bg-blue-50 rounded">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button className="p-1 text-red-600 hover:bg-red-50 rounded">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items_center">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-green-600" />
                  </div>
                  <div className="ml-3">
                    <p className="font-medium text-gray-900">Mike Chen</p>
                    <p className="text-sm text-gray-600">mike@company.com</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Recruiter</span>
                  <button className="p-1 text-blue-600 hover:bg-blue-50 rounded">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button className="p-1 text-red-600 hover:bg-red-50 rounded">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="flex items-center justify_between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-purple-600" />
                  </div>
                  <div className="ml-3">
                    <p className="font-medium text-gray-900">Lisa Rodriguez</p>
                    <p className="text-sm text-gray-600">lisa@company.com</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">Viewer</span>
                  <button className="p-1 text-blue-600 hover:bg-blue-50 rounded">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button className="p-1 text-red-600 hover:bg-red-50 rounded">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Total Team Members</p>
              <p className="font-medium">4 members</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Active Recruiters</p>
              <p className="font-medium">2 recruiters</p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center p-3 bg-gray-50 rounded-lg">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-blue-600" />
              </div>
              <div className="ml-3">
                <p className="font-medium text-gray-900">Sarah Johnson</p>
                <p className="text-sm text-gray-600">Admin • sarah@company.com</p>
              </div>
            </div>
            <div className="flex items-center p-3 bg-gray-50 rounded-lg">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-green-600" />
              </div>
              <div className="ml-3">
                <p className="font-medium text-gray-900">Mike Chen</p>
                <p className="text-sm text-gray-600">Recruiter • mike@company.com</p>
              </div>
            </div>
            <div className="flex items-center p-3 bg-gray-50 rounded-lg">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-purple-600" />
              </div>
              <div className="ml-3">
                <p className="font-medium text-gray-900">Lisa Rodriguez</p>
                <p className="text-sm text-gray-600">Viewer • lisa@company.com</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderSection = () => {
    switch (activeSection) {
      case 'company':
        return renderCompanyDetailsSection();
      case 'recruiter':
        return renderRecruiterDetailsSection();
      case 'hiring':
        return renderHiringPreferencesSection();
      case 'team':
        return renderTeamSection();
      default:
        return renderCompanyDetailsSection();
    }
  };

  return (
    <>
    <div className="min-h-screen bg-gray-50">
      <div className="pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Profile Header */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
            {/* Beautiful Background with Green/Teal Gradients and Patterns */}
            <div className="relative h-48 bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 overflow-hidden">
              {/* Animated Background Pattern */}
              <div className="absolute inset-0 opacity-20">
                <div className="absolute top-0 left-0 w-full h-full">
                  <div className="absolute top-10 left-10 w-20 h-20 bg-white rounded-full opacity-10 animate-pulse"></div>
                  <div className="absolute top-20 right-20 w-16 h-16 bg-white rounded-full opacity-10 animate-pulse delay-1000"></div>
                  <div className="absolute bottom-10 left-1/4 w-12 h-12 bg-white rounded-full opacity-10 animate-pulse delay-2000"></div>
                  <div className="absolute bottom-20 right-1/3 w-24 h-24 bg-white rounded-full opacity-10 animate-pulse delay-1500"></div>
                </div>
              </div>
              
              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/30 via-teal-500/30 to-cyan-500/30"></div>
              
              {/* Geometric Pattern */}
              <div className="absolute inset-0 opacity-10">
                <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <defs>
                    <pattern id="grid-recruiter" width="10" height="10" patternUnits="userSpaceOnUse">
                      <path d="M 10 0 L 0 0 0 10" fill="none" stroke="white" strokeWidth="0.5"/>
                    </pattern>
                  </defs>
                  <rect width="100" height="100" fill="url(#grid-recruiter)" />
                </svg>
              </div>
            </div>
            
            <div className="relative px-8 pb-8 -mt-16">
              <div className="flex items-end justify-between">
                <div className="flex items-end">
                  {/* Profile Picture with Beautiful Border */}
                  <div className="relative">
                    <div className="w-32 h-32 rounded-full border-4 border-white shadow-2xl bg-gradient-to-br from-emerald-400 to-teal-500 p-1">
                      <div className="w-full h-full rounded-full bg-gradient-to-br from-emerald-100 to-teal-200 flex items-center justify-center">
                        <Building2 className="w-12 h-12 text-emerald-700" />
                      </div>
                    </div>
                    {/* Decorative Ring */}
                    <div className="absolute -inset-2 rounded-full bg-gradient-to-r from-emerald-400 via-teal-500 to-cyan-600 opacity-20 animate-pulse"></div>
                    {/* Badge */}
                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center border-2 border-white shadow-lg">
                      <Crown className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <div className="ml-6">
                    <h1 className="text-3xl font-bold text-gray-900">{user.full_name}</h1>
                    <p className="text-gray-600">{user.email}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="inline-flex items-center px-3 py-1 text-sm font-medium bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-full shadow-sm">Recruiter</span>
                      <button
                        onClick={() => setShowFriends(true)}
                        className="inline-flex items-center px-3 py-1 text-sm bg-white/20 text-white rounded-full hover:bg-white/30"
                      >
                        <Users className="w-4 h-4 mr-1" />
                        Friends ({friends.length})
                      </button>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-3">
                  {isEditing ? (
                    <>
                      <button
                        onClick={() => setIsEditing(false)}
                        className="flex items-center px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold rounded-lg hover:from-emerald-600 hover:to-teal-700 transition-all duration-200 shadow-lg"
                      >
                        <Save className="w-4 h-4 mr-2" />
                        Save Profile
                      </button>
                      <button
                        onClick={() => setIsEditing(false)}
                        className="flex items-center px-4 py-2 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors duration-200"
                      >
                        <X className="w-4 h-4 mr-2" />
                        Cancel
                      </button>
                    </>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setIsEditing(true)}
                        className="flex items-center px-4 py-2 bg-white text-gray-800 font-semibold rounded-lg shadow hover:shadow-md border border-gray-200"
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        Edit Profile
                      </button>
                      <button
                        onClick={() => setShowFriends(true)}
                        className="flex items-center px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold rounded-lg hover:from-emerald-600 hover:to-teal-700 shadow"
                      >
                        <Users className="w-4 h-4 mr-2" />
                        Friends
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-4 gap-8">
            {/* Sidebar Navigation */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Profile Sections</h3>
                <nav className="space-y-2">
                  {sections.map((section) => {
                    const Icon = section.icon;
                    return (
                      <button
                        key={section.id}
                        onClick={() => setActiveSection(section.id)}
                        className={`w-full flex items-center px-3 py-2 rounded-lg text-left transition-colors ${
                          activeSection === section.id
                            ? 'bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-700 font-medium shadow-sm'
                            : 'text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        <Icon className="w-4 h-4 mr-3" />
                        {section.label}
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Contact Info */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mt-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Contact</h3>
                <div className="space-y-3 text-sm text-gray-700">
                  <div className="flex items-center"><User className="w-4 h-4 mr-3 text-gray-400"/>{user.full_name}</div>
                  <div className="flex items-center"><Mail className="w-4 h-4 mr-3 text-gray-400"/>{user.email}</div>
                  <div className="flex items-center"><Building2 className="w-4 h-4 mr-3 text-gray-400"/>TechCorp Solutions</div>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              {renderSection()}
            </div>
          </div>
        </div>
      </div>
    </div>
    {/* Friends Slide-over */}
    {showFriends && (
      <div className="fixed inset-0 z-50">
        <div className="absolute inset-0 bg-black/40" onClick={() => setShowFriends(false)} />
        <div className="absolute right-0 top-0 h-full w-full sm:w-[420px] bg-white shadow-xl animate-slide-in">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-600" />
              <h3 className="text-lg font-semibold text-gray-900">Your Friends</h3>
            </div>
            <button
              onClick={() => setShowFriends(false)}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
              aria-label="Close friends"
            >
              <XCircle className="w-5 h-5" />
            </button>
          </div>
          <div className="p-4">
            {loadingFriends ? (
              <div className="text-gray-500">Loading...</div>
            ) : friends.length === 0 ? (
              <div className="text-gray-600">No friends yet.</div>
            ) : (
              <ul className="divide-y divide-gray-200">
                {friends.map((f) => (
                  <li key={f.id} className="py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={f.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${f.email}`}
                        alt={f.full_name}
                        className="w-10 h-10 rounded-full border"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{f.full_name}</p>
                        <p className="text-xs text-gray-500 truncate">{f.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/user/${f.id}`}
                        className="inline-flex items-center px-3 py-1 text-sm border rounded-lg text-gray-700 hover:bg-gray-50"
                      >
                        View
                      </Link>
                      <Link
                        to={`/chat/${f.id}`}
                        className="inline-flex items-center px-3 py-1 text-sm bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                      >
                        <MessageCircle className="w-4 h-4 mr-1" />
                        Message
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    )}
    </>
  );
};

export default RecruiterProfile;


