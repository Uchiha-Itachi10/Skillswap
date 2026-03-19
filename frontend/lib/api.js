const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

class ApiClient {
  constructor() {
    this.baseUrl = API_URL;
  }

  getToken() {
    if (typeof window !== "undefined") {
      return localStorage.getItem("skillswap_token");
    }
    return null;
  }

  setToken(token) {
    if (typeof window !== "undefined") {
      localStorage.setItem("skillswap_token", token);
    }
  }

  removeToken() {
    if (typeof window !== "undefined") {
      localStorage.removeItem("skillswap_token");
      localStorage.removeItem("skillswap_user");
    }
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const token = this.getToken();

    const config = {
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    };

    if (config.body && typeof config.body === "object") {
      config.body = JSON.stringify(config.body);
    }

    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "API request failed");
    }

    return data;
  }

  // ─── Auth ──────────────────────────────────────────────────────────────

  async register(userData) {
    const data = await this.request("/auth/register", {
      method: "POST",
      body: userData,
    });
    this.setToken(data.data.token);
    if (typeof window !== "undefined") {
      localStorage.setItem("skillswap_user", JSON.stringify(data.data));
    }
    return data;
  }

  async login(credentials) {
    const data = await this.request("/auth/login", {
      method: "POST",
      body: credentials,
    });
    this.setToken(data.data.token);
    if (typeof window !== "undefined") {
      localStorage.setItem("skillswap_user", JSON.stringify(data.data));
    }
    return data;
  }

  async getMe() {
    return this.request("/auth/me");
  }

  logout() {
    this.removeToken();
  }

  // ─── Users ─────────────────────────────────────────────────────────────

  async getUsers(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/users?${query}`);
  }

  async getUser(id) {
    return this.request(`/users/${id}`);
  }

  async updateUser(id, data) {
    return this.request(`/users/${id}`, { method: "PUT", body: data });
  }

  async deleteUser(id) {
    return this.request(`/users/${id}`, { method: "DELETE" });
  }

  // ─── Skills ────────────────────────────────────────────────────────────

  async getSkills(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/skills?${query}`);
  }

  async getSkill(id) {
    return this.request(`/skills/${id}`);
  }

  async createSkill(skillData) {
    return this.request("/skills", { method: "POST", body: skillData });
  }

  async updateSkill(id, data) {
    return this.request(`/skills/${id}`, { method: "PUT", body: data });
  }

  async deleteSkill(id) {
    return this.request(`/skills/${id}`, { method: "DELETE" });
  }

  // ─── Transactions ──────────────────────────────────────────────────────

  async getTransactions(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/transactions?${query}`);
  }

  async getTransaction(id) {
    return this.request(`/transactions/${id}`);
  }

  async createTransaction(data) {
    return this.request("/transactions", { method: "POST", body: data });
  }

  async updateTransaction(id, data) {
    return this.request(`/transactions/${id}`, { method: "PUT", body: data });
  }

  // ─── Payments ──────────────────────────────────────────────────────────

  async createPaymentIntent(transactionId) {
    return this.request("/payments/create-intent", {
      method: "POST",
      body: { transactionId },
    });
  }
}

const api = new ApiClient();
export default api;
