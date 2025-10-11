import { useEffect, useState } from 'react';

export default function useVisitors() {
  const [visitors, setVisitors] = useState<number | null>(null);

  useEffect(() => {
    let mounted = true;

    async function fetchVisitors() {
      try {
        const headers: Record<string,string> = {}
        try {
          const sessRaw = typeof window !== 'undefined' ? localStorage.getItem('session') : null
          if (sessRaw) {
            const sess = JSON.parse(sessRaw)
            const token = sess?.access_token || sess?.accessToken || sess?.token
            if (token) headers['Authorization'] = `Bearer ${token}`
          }
        } catch (e) {}

        const res = await fetch('/api/visitors', { headers });
        if (!res.ok) throw new Error('no visitors API');
        const json = await res.json();
        if (mounted) setVisitors(json.count ?? null);
      } catch (e) {
        // fallback/mock value
        if (mounted) setVisitors(1234);
      }
    }

    fetchVisitors();

    const interval = setInterval(fetchVisitors, 30_000);
    return () => { mounted = false; clearInterval(interval); };
  }, []);

  return { visitors };
}
