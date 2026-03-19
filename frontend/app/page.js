"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import SkillCard from "../components/SkillCard";
import api from "../lib/api";

const CATEGORIES = [
  "Programming",
  "Design",
  "Marketing",
  "Music",
  "Language",
  "Fitness",
  "Cooking",
  "Photography",
  "Writing",
  "Finance",
  "Data Science",
];

export default function Home() {
  const [featuredSkills, setFeaturedSkills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const data = await api.getSkills({ limit: 6 });
        setFeaturedSkills(data.data);
      } catch (err) {
        console.error("Failed to fetch skills:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSkills();
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="text-center py-16 md:py-24">
        <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
          Exchange Skills,
          <br />
          <span className="text-primary-600">Grow Together</span>
        </h1>
        <p className="text-lg text-gray-500 max-w-2xl mx-auto mb-8">
          SkillSwap connects people who want to learn with people who love to
          teach. Pay with money or trade your own expertise.
        </p>
        <div className="flex justify-center gap-4">
          <Link href="/skills" className="btn-primary text-lg px-8 py-3">
            Browse Skills
          </Link>
          <Link href="/auth/register" className="btn-secondary text-lg px-8 py-3">
            Start Teaching
          </Link>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-3 gap-8 max-w-3xl mx-auto mb-16">
        {[
          { label: "Skills Listed", value: "40+" },
          { label: "Active Users", value: "20+" },
          { label: "Sessions Completed", value: "100+" },
        ].map(({ label, value }) => (
          <div key={label} className="text-center">
            <p className="text-3xl font-bold text-primary-600">{value}</p>
            <p className="text-sm text-gray-500 mt-1">{label}</p>
          </div>
        ))}
      </section>

      {/* Categories */}
      <section className="mb-16">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Browse by Category
        </h2>
        <div className="flex flex-wrap gap-3">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat}
              href={`/skills?category=${encodeURIComponent(cat)}`}
              className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:border-primary-300 hover:text-primary-700 transition-colors"
            >
              {cat}
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Skills */}
      <section className="mb-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Featured Skills</h2>
          <Link
            href="/skills"
            className="text-sm font-medium text-primary-600 hover:text-primary-700"
          >
            View all →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="card p-6 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/3 mb-3"></div>
                <div className="h-6 bg-gray-200 rounded w-2/3 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-full mb-4"></div>
                <div className="h-8 bg-gray-200 rounded w-1/4"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredSkills.map((skill) => (
              <SkillCard key={skill._id} skill={skill} />
            ))}
          </div>
        )}
      </section>

      {/* How It Works */}
      <section className="mb-16 bg-white rounded-2xl border border-gray-200 p-8 md:p-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
          How It Works
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              step: "1",
              title: "List Your Skills",
              desc: "Create a profile and list the skills you can teach. Set your rate or offer to exchange.",
            },
            {
              step: "2",
              title: "Find & Connect",
              desc: "Browse skills, filter by category, and request a session with someone whose expertise you need.",
            },
            {
              step: "3",
              title: "Learn & Grow",
              desc: "Pay securely via Stripe or swap skills. Rate your experience and build your reputation.",
            },
          ].map(({ step, title, desc }) => (
            <div key={step} className="text-center">
              <div className="w-12 h-12 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-lg font-bold mx-auto mb-4">
                {step}
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {title}
              </h3>
              <p className="text-sm text-gray-500">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
