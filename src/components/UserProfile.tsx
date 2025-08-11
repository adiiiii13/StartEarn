import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Mail, MessageCircle, UserPlus, Check } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { acceptFriendRequest, getFriendshipStatus, sendFriendRequest, type FriendshipStatus } from '../lib/friendService';
import { createNotification } from '../lib/notificationService';

interface UserRecord {
  id: string;
  full_name: string;
  email: string;
  role: 'employee' | 'recruiter';
  avatar_url?: string;
}

export default function UserProfile() {
  const { id } = useParams<{ id: string }>();
  const { user: currentUser } = useAuth();
  const [user, setUser] = useState<UserRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [friendStatus, setFriendStatus] = useState<FriendshipStatus>({ status: 'none' });
  const [requestId, setRequestId] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function fetchUser() {
      if (!id) return;
      setLoading(true);
      setError(null);
      try {
        const ref = doc(db, 'users', id);
        const snap = await getDoc(ref);
        if (!cancelled) {
          if (snap.exists()) {
            const data = snap.data() as Omit<UserRecord, 'id'>;
            setUser({ id, ...data });
            // friendship status
            if (currentUser) {
              const status = await getFriendshipStatus(currentUser.id, id);
              setFriendStatus(status);
              if (status.status === 'incoming' || status.status === 'outgoing') {
                setRequestId(status.requestId);
              } else {
                setRequestId(null);
              }
            }
          } else {
            setError('User not found');
          }
        }
      } catch (e) {
        if (!cancelled) setError('Failed to load user');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchUser();
    return () => {
      cancelled = true;
    };
  }, [id, currentUser]);

  const handleSendRequest = async () => {
    if (!currentUser || !user) return;
    setActionLoading(true);
    try {
      const idCreated = await sendFriendRequest(currentUser.id, user.id);
      setFriendStatus({ status: 'outgoing', requestId: idCreated });
      setRequestId(idCreated);
      // notify recipient
      await createNotification({
        userId: user.id,
        title: 'New Friend Request',
        message: `${currentUser.full_name} sent you a friend request`,
        type: 'system',
        isRead: false,
        data: { fromId: currentUser.id, fromName: currentUser.full_name }
      });
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(false);
    }
  };

  const handleAcceptRequest = async () => {
    if (!requestId || !currentUser || !user) return;
    setActionLoading(true);
    try {
      await acceptFriendRequest(requestId);
      setFriendStatus({ status: 'friends' });
      // notify sender
      await createNotification({
        userId: user.id,
        title: 'Friend Request Accepted',
        message: `${currentUser.full_name} accepted your friend request`,
        type: 'system',
        isRead: false,
        data: { toId: currentUser.id, toName: currentUser.full_name }
      });
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading profile...</div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white border border-gray-200 rounded-xl p-6 text-center shadow-sm">
          <div className="text-red-600 font-medium mb-2">{error || 'User not found'}</div>
          <Link to="/dashboard" className="text-blue-600 hover:text-blue-700">Go back</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="pt-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="h-32 bg-gradient-to-r from-blue-600 to-indigo-700"></div>
            <div className="px-8 pb-8 -mt-12">
              <div className="flex items-end">
                <img
                  src={user.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`}
                  alt={user.full_name}
                  className="w-24 h-24 rounded-full border-4 border-white shadow-md"
                />
                <div className="ml-6">
                  <h1 className="text-2xl font-bold text-gray-900">{user.full_name}</h1>
                  <div className="flex items-center text-gray-600 mt-1">
                    <Mail className="w-4 h-4 mr-2" />
                    <span className="text-sm">{user.email}</span>
                  </div>
                  <div className="mt-2">
                    <span className="inline-flex items-center px-3 py-1 text-sm font-medium bg-blue-100 text-blue-800 rounded-full">
                      {user.role === 'recruiter' ? 'Recruiter' : 'Job Seeker'}
                    </span>
                  </div>
                </div>
                <div className="ml-auto flex items-center gap-3">
                  {currentUser && friendStatus.status === 'none' && (
                    <button
                      onClick={handleSendRequest}
                      disabled={actionLoading}
                      className="inline-flex items-center px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                    >
                      <UserPlus className="w-4 h-4 mr-2" />
                      Add Friend
                    </button>
                  )}
                  {currentUser && friendStatus.status === 'outgoing' && (
                    <span className="inline-flex items-center px-4 py-2 border border-gray-200 text-gray-700 rounded-lg bg-gray-50">
                      Request sent
                    </span>
                  )}
                  {currentUser && friendStatus.status === 'incoming' && (
                    <button
                      onClick={handleAcceptRequest}
                      disabled={actionLoading}
                      className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                    >
                      <Check className="w-4 h-4 mr-2" />
                      Accept
                    </button>
                  )}
                  <Link
                    to={`/chat/${user.id}`}
                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Message
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-bold text-gray-900 mb-4">About</h2>
              <p className="text-gray-600">
                This is {user.full_name}'s public profile. More details will appear here as the user updates their profile.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


