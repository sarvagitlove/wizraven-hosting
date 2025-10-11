import { useEffect, useState } from "react";

type ProfileShape = {
  username?: string;
  email?: string;
  created_at?: string;
  updated_at?: string;
};

export default function Profile() {
  const [profile, setProfile] = useState<ProfileShape | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const user_id = localStorage.getItem("user_id");
    if (!user_id) {
      setMessage("Please login first.");
      return;
    }
  const API_BASE = process.env.NEXT_PUBLIC_API_BASE || (typeof window !== 'undefined' && window.location.hostname === 'localhost' ? 'http://localhost:8000' : '')
  fetch(`${API_BASE}/api/profile?user_id=${user_id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.detail) {
          setMessage(data.detail);
        } else {
          setProfile(data);
        }
      })
      .catch(() => setMessage("Error fetching profile"));
  }, []);

  if (message) return <div>{message}</div>;
  if (!profile) return <div>Loading...</div>;

  return (
    <div style={{ maxWidth: 400, margin: "auto" }}>
      <h2>Profile</h2>
      <p><b>Username:</b> {profile.username}</p>
      <p><b>Email:</b> {profile.email}</p>
      <p><b>Created At:</b> {profile.created_at}</p>
      <p><b>Updated At:</b> {profile.updated_at}</p>
    </div>
  );
}
