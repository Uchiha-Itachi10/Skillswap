"use client";

import Link from "next/link";

const categoryColors = {
  Programming: "badge-blue",
  Design: "badge-purple",
  Marketing: "badge-yellow",
  Music: "badge-green",
  Language: "badge-red",
  Fitness: "badge-green",
  Cooking: "badge-yellow",
  Photography: "badge-purple",
  Writing: "badge-blue",
  Finance: "badge-green",
  "Data Science": "badge-blue",
  Other: "badge-gray",
};

export default function SkillCard({ skill }) {
  const badgeClass = categoryColors[skill.category] || "badge-gray";

  return (
    <div className="card p-6 flex flex-col justify-between">
      <div>
        {/* Category + Level */}
        <div className="flex items-center gap-2 mb-3">
          <span className={badgeClass}>{skill.category}</span>
          <span className="badge-gray">{skill.level}</span>
        </div>

        {/* Title */}
        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
          {skill.title}
        </h3>

        {/* Description */}
        <p className="text-sm text-gray-500 mb-4 line-clamp-3">
          {skill.description}
        </p>

        {/* Owner */}
        {skill.owner && (
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-xs font-medium text-gray-600">
              {skill.owner.name?.charAt(0)}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">
                {skill.owner.name}
              </p>
              {skill.owner.rating > 0 && (
                <p className="text-xs text-gray-400">
                  ★ {skill.owner.rating.toFixed(1)}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Tags */}
        {skill.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {skill.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="text-xs px-2 py-0.5 bg-gray-100 text-gray-500 rounded"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div>
          {skill.isExchangeOnly ? (
            <span className="text-sm font-medium text-accent-600">
              Exchange Only
            </span>
          ) : (
            <span className="text-lg font-bold text-gray-900">
              ${skill.pricePerHour}
              <span className="text-sm font-normal text-gray-400">/hr</span>
            </span>
          )}
        </div>
        <Link
          href={`/skills/${skill._id}`}
          className="text-sm font-medium text-primary-600 hover:text-primary-700"
        >
          View Details →
        </Link>
      </div>
    </div>
  );
}
