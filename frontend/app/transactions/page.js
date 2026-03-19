"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "../../lib/api";
import toast from "react-hot-toast";

const statusColors = {
  pending: "badge-yellow",
  accepted: "badge-blue",
  rejected: "badge-red",
  in_progress: "badge-purple",
  completed: "badge-green",
  cancelled: "badge-gray",
};

export default function TransactionsPage() {
  const router = useRouter();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const token = api.getToken();
    if (!token) {
      router.push("/auth/login");
      return;
    }

    const stored = localStorage.getItem("skillswap_user");
    if (stored) setCurrentUser(JSON.parse(stored));

    fetchTransactions();
  }, [filter]);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filter !== "all") params.status = filter;
      const data = await api.getTransactions(params);
      setTransactions(data.data);
    } catch (err) {
      toast.error("Failed to load transactions");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (txId, newStatus) => {
    try {
      await api.updateTransaction(txId, { status: newStatus });
      toast.success(`Transaction ${newStatus}`);
      fetchTransactions();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-2">
        My Transactions
      </h1>
      <p className="text-gray-500 mb-8">
        Manage your skill exchange sessions.
      </p>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {["all", "pending", "accepted", "in_progress", "completed"].map((f) => (
          <button
            key={f}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === f
                ? "bg-primary-600 text-white"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
            }`}
            onClick={() => setFilter(f)}
          >
            {f === "all" ? "All" : f.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase())}
          </button>
        ))}
      </div>

      {/* Transactions List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card p-6 animate-pulse">
              <div className="h-5 bg-gray-200 rounded w-1/3 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-400 text-lg">No transactions found.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {transactions.map((tx) => {
            const isProvider =
              currentUser && tx.provider?._id === currentUser._id;

            return (
              <div key={tx._id} className="card p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-gray-900">
                        {tx.skill?.title || "Skill"}
                      </h3>
                      <span className={statusColors[tx.status] || "badge-gray"}>
                        {tx.status.replace("_", " ")}
                      </span>
                      <span className="badge-gray">{tx.type}</span>
                    </div>

                    <p className="text-sm text-gray-500">
                      {isProvider ? "Requested by" : "Provider"}:{" "}
                      <span className="font-medium text-gray-700">
                        {isProvider ? tx.requester?.name : tx.provider?.name}
                      </span>
                      {" · "}
                      {tx.duration}h
                      {tx.type === "paid" && tx.amount > 0 && (
                        <>
                          {" · "}${(tx.amount / 100).toFixed(2)}
                        </>
                      )}
                      {tx.scheduledDate && (
                        <>
                          {" · "}
                          {new Date(tx.scheduledDate).toLocaleDateString()}
                        </>
                      )}
                    </p>

                    {tx.notes && (
                      <p className="text-sm text-gray-400 mt-1">
                        "{tx.notes}"
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 flex-shrink-0">
                    {tx.status === "pending" && isProvider && (
                      <>
                        <button
                          className="btn-primary text-sm"
                          onClick={() => handleStatusUpdate(tx._id, "accepted")}
                        >
                          Accept
                        </button>
                        <button
                          className="btn-secondary text-sm text-red-600 border-red-200 hover:bg-red-50"
                          onClick={() => handleStatusUpdate(tx._id, "rejected")}
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {tx.status === "accepted" && (
                      <button
                        className="btn-accent text-sm"
                        onClick={() =>
                          handleStatusUpdate(tx._id, "in_progress")
                        }
                      >
                        Start Session
                      </button>
                    )}
                    {tx.status === "in_progress" && (
                      <button
                        className="btn-primary text-sm"
                        onClick={() =>
                          handleStatusUpdate(tx._id, "completed")
                        }
                      >
                        Mark Complete
                      </button>
                    )}
                    {["pending", "accepted"].includes(tx.status) && (
                      <button
                        className="btn-secondary text-sm"
                        onClick={() =>
                          handleStatusUpdate(tx._id, "cancelled")
                        }
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
