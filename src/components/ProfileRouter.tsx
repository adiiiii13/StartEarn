import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import JobSeekerProfile from './JobSeekerProfile';
import RecruiterProfile from './RecruiterProfile';

export default function ProfileRouter() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading profile...</div>
      </div>
    );
  }

  if (!user) return null;

  return user.role === 'recruiter' ? <RecruiterProfile /> : <JobSeekerProfile />;
}


