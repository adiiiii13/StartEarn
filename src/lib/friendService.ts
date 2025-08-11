import {
  addDoc,
  collection,
  doc,
  getDocs,
  getDoc,
  limit,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  documentId,
  onSnapshot,
} from 'firebase/firestore';
import { db } from './firebase';

export interface FriendRequest {
  id?: string;
  fromId: string;
  toId: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: Timestamp;
}

export interface FriendEdge {
  id?: string;
  userId: string;
  friendId: string;
  createdAt: Timestamp;
}

export type FriendshipStatus =
  | { status: 'self' }
  | { status: 'friends' }
  | { status: 'outgoing'; requestId: string }
  | { status: 'incoming'; requestId: string }
  | { status: 'none' };

export interface FriendProfileSummary {
  id: string;
  full_name: string;
  email: string;
  role: 'employee' | 'recruiter';
  avatar_url?: string;
}

export async function getFriendshipStatus(currentUserId: string, otherUserId: string): Promise<FriendshipStatus> {
  if (currentUserId === otherUserId) return { status: 'self' };

  // Check if already friends
  const friendsRef = collection(db, 'friends');
  const friendsQ = query(
    friendsRef,
    where('userId', '==', currentUserId),
    where('friendId', '==', otherUserId),
    limit(1)
  );
  const friendsSnap = await getDocs(friendsQ);
  if (!friendsSnap.empty) return { status: 'friends' };

  // Check outgoing request
  const reqRef = collection(db, 'friend_requests');
  const outgoingQ = query(
    reqRef,
    where('fromId', '==', currentUserId),
    where('toId', '==', otherUserId),
    where('status', '==', 'pending'),
    limit(1)
  );
  const outgoingSnap = await getDocs(outgoingQ);
  if (!outgoingSnap.empty) return { status: 'outgoing', requestId: outgoingSnap.docs[0].id };

  // Check incoming request
  const incomingQ = query(
    reqRef,
    where('fromId', '==', otherUserId),
    where('toId', '==', currentUserId),
    where('status', '==', 'pending'),
    limit(1)
  );
  const incomingSnap = await getDocs(incomingQ);
  if (!incomingSnap.empty) return { status: 'incoming', requestId: incomingSnap.docs[0].id };

  return { status: 'none' };
}

export async function sendFriendRequest(fromId: string, toId: string) {
  if (fromId === toId) throw new Error('Cannot send request to yourself');
  const reqRef = collection(db, 'friend_requests');
  const docRef = await addDoc(reqRef, {
    fromId,
    toId,
    status: 'pending',
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function acceptFriendRequest(requestId: string) {
  const requestDoc = await getDoc(doc(db, 'friend_requests', requestId));
  if (!requestDoc.exists()) throw new Error('Request not found');
  const data = requestDoc.data() as { fromId: string; toId: string; status: string };
  if (data.status !== 'pending') return;

  // Mark as accepted
  await updateDoc(doc(db, 'friend_requests', requestId), { status: 'accepted' });

  // Create friend edges both directions
  const friendsRef = collection(db, 'friends');
  await addDoc(friendsRef, { userId: data.fromId, friendId: data.toId, createdAt: serverTimestamp() });
  await addDoc(friendsRef, { userId: data.toId, friendId: data.fromId, createdAt: serverTimestamp() });
}

export async function declineFriendRequest(requestId: string) {
  const requestRef = doc(db, 'friend_requests', requestId);
  await updateDoc(requestRef, { status: 'declined' });
}

export async function getFriends(userId: string): Promise<FriendProfileSummary[]> {
  const friendsRef = collection(db, 'friends');
  const q = query(friendsRef, where('userId', '==', userId));
  const snap = await getDocs(q);
  const friendIds = snap.docs.map((d) => (d.data() as any).friendId) as string[];
  if (friendIds.length === 0) return [];

  // Firestore 'in' supports up to 10 items; chunk if needed
  const chunks: string[][] = [];
  for (let i = 0; i < friendIds.length; i += 10) {
    chunks.push(friendIds.slice(i, i + 10));
  }

  const usersCol = collection(db, 'users');
  const results: FriendProfileSummary[] = [];
  for (const chunk of chunks) {
    const usersQ = query(usersCol, where(documentId(), 'in', chunk));
    const usersSnap = await getDocs(usersQ);
    usersSnap.forEach((docSnap) => {
      const data = docSnap.data() as Omit<FriendProfileSummary, 'id'>;
      results.push({ id: docSnap.id, ...data });
    });
  }
  return results;
}

export function subscribeToFriends(
  userId: string,
  callback: (friendIds: string[]) => void
) {
  const friendsRef = collection(db, 'friends');
  const q = query(friendsRef, where('userId', '==', userId));
  return onSnapshot(q, (snapshot) => {
    const ids = snapshot.docs.map((d) => (d.data() as any).friendId as string);
    callback(ids);
  });
}

export async function getFriendProfilesByIds(friendIds: string[]): Promise<FriendProfileSummary[]> {
  if (friendIds.length === 0) return [];
  const chunks: string[][] = [];
  for (let i = 0; i < friendIds.length; i += 10) {
    chunks.push(friendIds.slice(i, i + 10));
  }
  const usersCol = collection(db, 'users');
  const results: FriendProfileSummary[] = [];
  for (const chunk of chunks) {
    const usersQ = query(usersCol, where(documentId(), 'in', chunk));
    const usersSnap = await getDocs(usersQ);
    usersSnap.forEach((docSnap) => {
      const data = docSnap.data() as Omit<FriendProfileSummary, 'id'>;
      results.push({ id: docSnap.id, ...data });
    });
  }
  return results;
}


