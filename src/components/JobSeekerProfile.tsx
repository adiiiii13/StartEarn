import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User, Mail, MapPin, FileText, Briefcase, Star, GraduationCap, Globe, Target, Plus, Edit, Save, X, Users, XCircle, MessageCircle, UserPlus } from 'lucide-react';
import { FriendProfileSummary, getFriends, subscribeToFriends, getFriendProfilesByIds } from '../lib/friendService';

const JobSeekerProfile: React.FC = () => {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [activeSection, setActiveSection] = useState('resume');
  const [showFriends, setShowFriends] = useState(false);
  const [friends, setFriends] = useState<FriendProfileSummary[]>([]);
  const [loadingFriends, setLoadingFriends] = useState(false);

  if (!user) return null;

  const sections = [
    { id: 'resume', label: 'Details & Resume', icon: FileText },
    { id: 'portfolio', label: 'Portfolio', icon: Globe },
    { id: 'education', label: 'Education', icon: GraduationCap },
    { id: 'skills', label: 'Skills', icon: Star },
    { id: 'experience', label: 'Work Experience', icon: Briefcase },
    { id: 'preferences', label: 'Career Preferences', icon: Target },
  ];

  useEffect(() => {
    if (!user) return;
    // Initial load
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
    // Realtime updates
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

  const renderResumeSection = () => (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
        <FileText className="w-5 h-5 mr-2"/>Details & Resume
      </h2>
      {isEditing ? (
        <div className="space-y-6">
          {/* Personal Details */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Details</h3>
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
                <input type="tel" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="+91 98765 43210" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                <input type="text" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Mumbai, Maharashtra" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth</label>
                <input type="date" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nationality</label>
                <input type="text" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Indian" />
              </div>
            </div>
          </div>

          {/* Professional Summary */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Professional Summary</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Bio/Introduction</label>
              <textarea 
                rows={4} 
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
                placeholder="Write a compelling professional summary that highlights your key strengths, experience, and career objectives..."
              />
              <p className="text-sm text-gray-500 mt-1">This will be displayed on your profile and seen by recruiters</p>
            </div>
          </div>

          {/* Resume Upload */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Resume</h3>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">Upload your resume to showcase your experience</p>
              <input type="file" accept=".pdf,.doc,.docx" className="hidden" id="resume-upload" />
              <label htmlFor="resume-upload" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer">
                Upload Resume
              </label>
            </div>
          </div>

          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            Save Details
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Personal Details Display */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Details</h3>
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
                <p className="text-sm text-gray-600">Phone Number</p>
                <p className="font-medium">+91 98765 43210</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Location</p>
                <p className="font-medium">Mumbai, Maharashtra</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Date of Birth</p>
                <p className="font-medium">15 March 1995</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Nationality</p>
                <p className="font-medium">Indian</p>
              </div>
            </div>
          </div>

          {/* Professional Summary Display */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Professional Summary</h3>
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-gray-800 leading-relaxed">
                Passionate and results-driven software developer with 5+ years of experience in full-stack development. 
                Specialized in React, Node.js, and cloud technologies. Proven track record of delivering high-quality 
                applications and leading development teams. Committed to continuous learning and staying updated with 
                the latest industry trends. Seeking opportunities to contribute to innovative projects and grow 
                professionally in a dynamic environment.
              </p>
            </div>
          </div>

          {/* Resume Display */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Resume</h3>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center">
                <FileText className="w-8 h-8 text-blue-600 mr-3" />
                <div>
                  <p className="font-medium">resume.pdf</p>
                  <p className="text-sm text-gray-500">Uploaded 2 days ago</p>
                </div>
              </div>
              <button className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
                Download
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderPortfolioSection = () => (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
        <Globe className="w-5 h-5 mr-2"/>Portfolio & Links
      </h2>
      {isEditing ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">LinkedIn Profile</label>
              <input type="url" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="https://linkedin.com/in/yourprofile" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">GitHub Profile</label>
              <input type="url" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="https://github.com/yourusername" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Portfolio Website</label>
              <input type="url" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="https://yourportfolio.com" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Behance/Dribbble</label>
              <input type="url" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="https://behance.net/yourprofile" />
            </div>
          </div>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            Save Links
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">LinkedIn</p>
              <p className="font-medium">linkedin.com/in/johndoe</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">GitHub</p>
              <p className="font-medium">github.com/johndoe</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Portfolio</p>
              <p className="font-medium">johndoe.dev</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Behance</p>
              <p className="font-medium">behance.net/johndoe</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderEducationSection = () => (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-900 flex items-center">
          <GraduationCap className="w-5 h-5 mr-2"/>Education
        </h2>
        {isEditing && (
          <button className="flex items-center px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
            <Plus className="w-4 h-4 mr-1" />
            Add Education
          </button>
        )}
      </div>
      {isEditing ? (
        <div className="space-y-4">
          <div className="border border-gray-200 rounded-lg p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Degree</label>
                <input type="text" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Bachelor of Technology" />
              </div>
              <div>
                <label className="block text_sm font-medium text-gray-700 mb-2">Institution</label>
                <input type="text" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="University Name" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Duration</label>
                <input type="text" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="2020 - 2024" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Grade</label>
                <input type="text" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="8.5/10" />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="border border-gray-200 rounded-lg p-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-gray-900">Bachelor of Technology in Computer Science</h3>
                <p className="text-gray-600">Indian Institute of Technology, Delhi</p>
                <p className="text-sm text-gray-500">2020 - 2024 • CGPA: 8.5/10</p>
              </div>
            </div>
          </div>
          <div className="border border-gray-200 rounded-lg p-4">
            <div className="flex justify_between items-start">
              <div>
                <h3 className="font-semibold text-gray-900">Higher Secondary Education</h3>
                <p className="text-gray-600">Delhi Public School, Delhi</p>
                <p className="text-sm text-gray-500">2018 - 2020 • Percentage: 92%</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderSkillsSection = () => (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
        <Star className="w-5 h-5 mr-2"/>Skills
      </h2>
      {isEditing ? (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Add Skills (comma separated)</label>
            <input type="text" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="React, TypeScript, Node.js, Python, AWS" />
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">React</span>
            <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">TypeScript</span>
            <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">Node.js</span>
            <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">Python</span>
            <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">AWS</span>
            <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">MongoDB</span>
          </div>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            Update Skills
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">React</span>
          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">TypeScript</span>
          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">Node.js</span>
          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">Python</span>
          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">AWS</span>
          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">MongoDB</span>
        </div>
      )}
    </div>
  );

  const renderExperienceSection = () => (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-900 flex items-center">
          <Briefcase className="w-5 h-5 mr-2"/>Work Experience
        </h2>
        {isEditing && (
          <button className="flex items-center px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
            <Plus className="w-4 h-4 mr-1" />
            Add Experience
          </button>
        )}
      </div>
      {isEditing ? (
        <div className="space-y-4">
          <div className="border border-gray-200 rounded-lg p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Job Title</label>
                <input type="text" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Frontend Developer" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Company</label>
                <input type="text" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="TechCorp India" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Duration</label>
                <input type="text" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="June 2023 - Present" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Job Type</label>
                <select className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Internship</option>
                  <option>Freelance</option>
                </select>
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea rows={3} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Describe your role and achievements..." />
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="border border-gray-200 rounded-lg p-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-gray-900">Frontend Developer</h3>
                <p className="text-blue-600 font-medium">TechCorp India</p>
                <p className="text-sm text-gray-500">June 2023 - Present • Full-time</p>
                <p className="text-gray-600 mt-2">Developed responsive web applications using React and TypeScript. Collaborated with cross-functional teams to deliver high-quality software solutions.</p>
              </div>
            </div>
          </div>
          <div className="border border-gray-200 rounded-lg p-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-gray-900">Software Engineering Intern</h3>
                <p className="text-blue-600 font-medium">StartupXYZ</p>
                <p className="text-sm text-gray-500">May 2023 - August 2023 • Internship</p>
                <p className="text_gray-600 mt-2">Built REST APIs using Node.js and Express. Implemented database schemas and optimized query performance.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderPreferencesSection = () => (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
        <Target className="w-5 h-5 mr-2"/>Career Preferences
      </h2>
      {isEditing ? (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Job Roles</label>
            <input type="text" className="w_full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Frontend Developer, Full Stack Developer, React Developer" />
          </div>
          <div>
            <label className="block text-sm font_medium text-gray-700 mb-2">Industries of Interest</label>
            <input type="text" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Technology, Fintech, E-commerce, Healthcare" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Desired Salary Range (₹)</label>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Min" />
              <input type="number" className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Max" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Job Type</label>
            <select className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent">
              <option>Full-Time</option>
              <option>Part-Time</option>
              <option>Internship</option>
              <option>Freelance</option>
              <option>Remote</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Locations</label>
            <input type="text" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus_border-transparent" placeholder="Mumbai, Bangalore, Delhi, Remote" />
          </div>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            Save Preferences
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Preferred Roles</p>
              <p className="font-medium">Frontend Developer, Full Stack Developer</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Industries</p>
              <p className="font-medium">Technology, Fintech, E-commerce</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Salary Range</p>
              <p className="font-medium">₹8,00,000 - ₹15,00,000</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Job Type</p>
              <p className="font-medium">Full-Time, Remote</p>
            </div>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Preferred Locations</p>
            <p className="font-medium">Mumbai, Bangalore, Delhi, Remote</p>
          </div>
        </div>
      )}
    </div>
  );

  const renderSection = () => {
    switch (activeSection) {
      case 'resume':
        return renderResumeSection();
      case 'portfolio':
        return renderPortfolioSection();
      case 'education':
        return renderEducationSection();
      case 'skills':
        return renderSkillsSection();
      case 'experience':
        return renderExperienceSection();
      case 'preferences':
        return renderPreferencesSection();
      default:
        return renderResumeSection();
    }
  };

  return (
    <>
    <div className="min-h-screen bg-gray-50">
      <div className="pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Profile Header */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
            {/* Beautiful Background with Multiple Gradients and Patterns */}
            <div className="relative h-56 sm:h-64 bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 overflow-hidden">
              {/* Animated Background Pattern */}
              <div className="absolute inset-0 opacity-20">
                <div className="absolute top-0 left-0 w-full h-full">
                  <div className="absolute top-10 left-10 w-20 h-20 bg_white rounded-full opacity-10 animate-pulse"></div>
                  <div className="absolute top-20 right-20 w-16 h-16 bg-white rounded-full opacity-10 animate-pulse delay-1000"></div>
                  <div className="absolute bottom-10 left-1/4 w-12 h-12 bg-white rounded-full opacity-10 animate-pulse delay-2000"></div>
                  <div className="absolute bottom-20 right-1/3 w-24 h-24 bg-white rounded-full opacity-10 animate-pulse delay-1500"></div>
                </div>
              </div>
              
              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/30 via-purple-500/30 to-indigo-500/30"></div>
              
              {/* Geometric Pattern */}
              <div className="absolute inset-0 opacity-10">
                <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <defs>
                    <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                      <path d="M 10 0 L 0 0 0 10" fill="none" stroke="white" strokeWidth="0.5"/>
                    </pattern>
                  </defs>
                  <rect width="100" height="100" fill="url(#grid)" />
                </svg>
              </div>
            </div>
            
            <div className="relative px-4 sm:px-8 pb-8 -mt-16">
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                <div className="flex items-end">
                  {/* Profile Picture with Beautiful Border */}
                  <div className="relative">
                    <div className="w-32 h-32 rounded-full border-4 border-white shadow-2xl bg-gradient-to-br from-blue-400 to-purple-500 p-1">
                      <img
                        src={user.avatar_url}
                        alt="Avatar"
                        className="w-full h-full rounded-full object-cover"
                      />
                    </div>
                    {/* Decorative Ring */}
                    <div className="absolute -inset-2 rounded-full bg-gradient-to-r from-blue-400 via-purple-500 to-indigo-600 opacity-20 animate-pulse"></div>
                  </div>
                  <div className="ml-4 sm:ml-6">
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{user.full_name}</h1>
                    <p className="text-gray-600">{user.email}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="inline-flex items-center px-3 py-1 text-xs sm:text-sm font-medium bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full shadow-sm">Job Seeker</span>
                      <button
                        onClick={() => setShowFriends(true)}
                        className="inline-flex items-center px-3 py-1 text-xs sm:text-sm border border-white/60 text-white rounded-full hover:bg-white/10"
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
                        className="flex items-center px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all duration-200 shadow-lg"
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
                        className="flex items-center px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-purple-700 shadow"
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
                            ? 'bg-gradient-to-r from-blue-100 to-purple-100 text-blue-700 font-medium shadow-sm'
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
                  <div className="flex items-center"><MapPin className="w-4 h-4 mr-3 text-gray-400"/>Mumbai, India</div>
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
              <Users className="w-5 h-5 text-blue-600" />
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
                      <a
                        href={`#/user/${f.id}`}
                        className="inline-flex items-center px-3 py-1 text-sm border rounded-lg text-gray-700 hover:bg-gray-50"
                      >
                        View
                      </a>
                      <a
                        href={`#/chat/${f.id}`}
                        className="inline-flex items-center px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                      >
                        <MessageCircle className="w-4 h-4 mr-1" />
                        Message
                      </a>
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

export default JobSeekerProfile;


