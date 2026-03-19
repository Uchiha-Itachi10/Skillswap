"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import SkillCard from "../../../components/SkillCard";
import api from "../../../lib/api";

export default function ProfilePage() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isOwnProfile, setIsOwnProfile] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", bio: "" });

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const data = await api.getUser(id);
        setUser(data.data);
        setEditForm({ name: data.data.name, bio: data.data.bio });

        const stored = localStorage.getItem("skillswap_user");
        if (stored) {
          const currentUser = JSON.parse(stored);
          setIsOwnProfile(currentUser._id === id);
        }
      } catch (err) {
        console.error("Failed to fetch user:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [id]);

  const handleSave = async () => {
    try {
      const data = await api.updateUser(id, editForm);
      setUser(data.data);
      setEditing(false);
    } catch (err) {
      console.error("Failed to update profile:", err);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto animate-pulse">
        <div className="h-20 w-20 bg-gray-200 rounded-full mb-4"></div>
        <div className="h-6 bg-gray-200 rounded w-1/3 mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-400 text-lg">User not found.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Profile Header */}
      <div className="card p-8 mb-8">
        <div className="flex items-start gap-6">
          <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center text-3xl font-bold text-primary-700 flex-shrink-0">
            {user.name?.charAt(0)}
          </div>
          <div className="flex-1">
            {editing ? (
              <div className="space-y-3">
                <input
                  type="text"
                  className="input-field"
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm({ ...editForm, name: e.target.value })
                  }
                />
                <textarea
                  className="input-field"
                  rows={3}
                  value={editForm.bio}
                  onChange={(e) =>
                    setEditForm({ ...editForm, bio: e.target.value })
                  }
                />
                <div className="flex gap-2">
                  <button className="btn-primary text-sm" onClick={handleSave}>
                    Save
                  </button>
                  <button
                    className="btn-secondary text-sm"
                    onClick={() => setEditing(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h1 className="text-2xl font-bold text-gray-900">
                  {user.name}
                </h1>
                {user.location?.city && (
                  <p className="text-sm text-gray-500 mt-1">
                    📍 {user.location.city}
                    {user.location.state && `, ${user.location.state}`}
                  </p>
                )}
                {user.rating > 0 && (
                  <p className="text-sm text-gray-500 mt-1">
                    ★ {user.rating.toFixed(1)} ({user.reviewCount} reviews)
                  </p>
                )}
                <p className="text-gray-600 mt-3">{user.bio}</p>
                {isOwnProfile && (
                  <button
                    className="btn-secondary text-sm mt-4"
                    onClick={() => setEditing(true)}
                  >
                    Edit Profile
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Skills Wanted */}
      {user.skillsWanted?.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">
            Looking to Learn
          </h2>
          <div className="flex flex-wrap gap-2">
            {user.skillsWanted.map((skill) => (
              <span
                key={skill}
                className="px-3 py-1 bg-accent-100 text-accent-700 rounded-full text-sm font-medium"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Skills Offered */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Skills Offered
          </h2>
          {isOwnProfile && (
            <Link href="/skills/new" className="btn-primary text-sm">
              + Add Skill
            </Link>
          )}
        </div>

        {user.skillsOffered?.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {user.skillsOffered.map((skill) => (
              <SkillCard key={skill._id} skill={{ ...skill, owner: user }} />
            ))}
          </div>
        ) : (
          <p className="text-gray-400">No skills listed yet.</p>
        )}
      </div>
    </div>
  );
}
