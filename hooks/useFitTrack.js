import { useState, useEffect } from 'react';
import {
  doc,
  collection,
  query,
  orderBy,
  onSnapshot,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';

export function useActivities() {
  const { user } = useAuth();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user?.uid) {
      setData([]);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'users', user.uid, 'activities'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      snap => {
        setData(
          snap.docs.map(d => ({
            id: d.id,
            ...d.data(),
          }))
        );
        setError(null);
        setLoading(false);
      },
      err => {
        setError(err);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user?.uid]);

  return { data, loading, error };
}

export function useProfile() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user?.uid) {
      setData(null);
      setLoading(false);
      return;
    }

    const unsubscribe = onSnapshot(
      doc(db, 'users', user.uid),
      snap => {
        setData(snap.exists() ? snap.data() : null);
        setError(null);
        setLoading(false);
      },
      err => {
        setError(err);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user?.uid]);

  return { data, loading, error };
}

export function useBadges() {
  const { user } = useAuth();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user?.uid) {
      setData([]);
      setLoading(false);
      return;
    }

    const unsubscribe = onSnapshot(
      collection(db, 'users', user.uid, 'achievements'),
      snap => {
        setData(
          snap.docs.map(d => ({
            id: d.id,
            ...d.data(),
          }))
        );
        setError(null);
        setLoading(false);
      },
      err => {
        setError(err);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user?.uid]);

  return { data, loading, error };
}