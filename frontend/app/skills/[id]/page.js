"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import api from "../../../lib/api";
import toast from "react-hot-toast";

export default function SkillDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [skill, setSkill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    duration: 1,
    type: "paid",
    exchangeSkillOffered: "",
    notes: "",
  });

  useEffect(() => {
    const fetchSkill = async () => {
      try {
        const data = await api.getSkill(id);
        setSkill(data.data);
      } catch (err) {
        toast.error("Skill not found");
        router.push("/skills");
      } finally {
        setLoading(false);
      }
    };
    fetchSkill();
  }, [id]);

  const handleBook = async (e) => {
    e.preventDefault();

    const token = api.getToken();
    if (!token) {
      toast.error("Please log in to book a session");
      router.push("/auth/login");
      return;
    }

    setBooking(true);
    try {
      const data = await api.createTransaction({
        skillId: id,
        duration: parseFloat(bookingForm.duration),
        type: bookingForm.type,
        exchangeSkillOffered: bookingForm.exchangeSkillOffered,
        scheduledDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        notes: bookingForm.notes,
      });

      toast.success("Session requested! Waiting for provider to accept.");
      router.push("/transactions");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/2 mb-4"></div>
        <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
      </div>
    );
  }

  if (!skill) return null;

  return (
    <div className="max-w-4xl mx-auto">
      <Link
        href="/skills"
        className="text-sm text-gray-500 hover:text-gray-700 mb-4 inline-block"
      >
        ← Back to Skills
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2 mb-3">
            <span className="badge-blue">{skill.category}</span>
            <span className="badge-gray">{skill.level}</span>
            <span className="badge-gray">{skill.availability}</span>
            <span className="badge-gray">{skill.deliveryMode}</span>
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            {skill.title}
          </h1>

          <p className="text-gray-600 leading-relaxed mb-6">
            {skill.description}
          </p>

          {skill.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {skill.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Owner Card */}
          {skill.owner && (
            <div className="card p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-3">
                TAUGHT BY
              </h3>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-primary-100 rounded-full flex items-center justify-center text-xl font-bold text-primary-700">
                  {skill.owner.name?.charAt(0)}
                </div>
                <div>
                  <Link
                    href={`/profile/${skill.owner._id}`}
                    className="text-lg font-semibold text-gray-900 hover:text-primary-600"
                  >
                    {skill.owner.name}
                  </Link>
                  {skill.owner.rating > 0 && (
                    <p className="text-sm text-gray-500">
                      ★ {skill.owner.rating.toFixed(1)} ({skill.owner.reviewCount}{" "}
                      reviews)
                    </p>
                  )}
                  {skill.owner.bio && (
                    <p className="text-sm text-gray-400 mt-1 line-clamp-2">
                      {skill.owner.bio}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Booking Sidebar */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <div className="text-center mb-6">
              {skill.isExchangeOnly ? (
                <p className="text-2xl font-bold text-accent-600">
                  Exchange Only
                </p>
              ) : (
                <p className="text-3xl font-bold text-gray-900">
                  ${skill.pricePerHour}
                  <span className="text-base font-normal text-gray-400">
                    /hour
                  </span>
                </p>
              )}
            </div>

            <form onSubmit={handleBook} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">
                  Duration (hours)
                </label>
                <select
                  className="input-field"
                  value={bookingForm.duration}
                  onChange={(e) =>
                    setBookingForm({ ...bookingForm, duration: e.target.value })
                  }
                >
                  <option value="0.5">30 min</option>
                  <option value="1">1 hour</option>
                  <option value="1.5">1.5 hours</option>
                  <option value="2">2 hours</option>
                  <option value="3">3 hours</option>
                </select>
              </div>

              {!skill.isExchangeOnly && (
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    Session Type
                  </label>
                  <select
                    className="input-field"
                    value={bookingForm.type}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, type: e.target.value })
                    }
                  >
                    <option value="paid">Paid Session</option>
                    <option value="exchange">Skill Exchange</option>
                  </select>
                </div>
              )}

              {(bookingForm.type === "exchange" || skill.isExchangeOnly) && (
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    Skill You're Offering
                  </label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="e.g., Python tutoring"
                    value={bookingForm.exchangeSkillOffered}
                    onChange={(e) =>
                      setBookingForm({
                        ...bookingForm,
                        exchangeSkillOffered: e.target.value,
                      })
                    }
                  />
                </div>
              )}

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">
                  Message (optional)
                </label>
                <textarea
                  className="input-field"
                  rows={3}
                  placeholder="What do you want to learn?"
                  value={bookingForm.notes}
                  onChange={(e) =>
                    setBookingForm({ ...bookingForm, notes: e.target.value })
                  }
                />
              </div>

              {bookingForm.type === "paid" && !skill.isExchangeOnly && (
                <p className="text-sm text-gray-500 text-center">
                  Total:{" "}
                  <span className="font-semibold text-gray-900">
                    ${(skill.pricePerHour * bookingForm.duration).toFixed(2)}
                  </span>
                </p>
              )}

              <button
                type="submit"
                className="btn-primary w-full"
                disabled={booking}
              >
                {booking ? "Requesting..." : "Request Session"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
