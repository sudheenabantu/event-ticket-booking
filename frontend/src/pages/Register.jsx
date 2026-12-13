
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await api.post("/auth/register", form);
      navigate("/login");
    } catch (err) {
      setError(
        err.response?.data?.detail || "Registration failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-100 via-white to-indigo-100 px-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 md:p-10 rounded-2xl shadow-xl w-full max-w-md"
      >
        <h1 className="text-3xl font-extrabold text-center">
          Create Account
        </h1>

        <p className="text-gray-500 text-center mt-2 mb-7">
          Join EventEase and discover amazing events.
        </p>

        {error && (
          <p className="bg-red-50 text-red-600 p-3 rounded-lg mb-4">
            {error}
          </p>
        )}

        <input
          name="username"
          placeholder="Username"
          value={form.username}
          onChange={handleChange}
          required
          minLength={3}
          className="w-full border border-slate-200 rounded-xl p-3 mb-4 outline-none focus:ring-2 focus:ring-violet-400"
        />

        <input
          type="email"
          name="email"
          placeholder="Email address"
          value={form.email}
          onChange={handleChange}
          required
          className="w-full border border-slate-200 rounded-xl p-3 mb-4 outline-none focus:ring-2 focus:ring-violet-400"
        />

        <div className="relative mb-5">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Password (minimum 8 characters)"
            value={form.password}
            onChange={handleChange}
            required
            minLength={8}
            className="w-full border border-slate-200 rounded-xl p-3 pr-20 outline-none focus:ring-2 focus:ring-violet-400"
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-violet-700"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>

        <button
          disabled={loading}
          className="w-full bg-violet-700 text-white font-bold p-3 rounded-xl hover:bg-violet-800 disabled:opacity-50"
        >
          {loading ? "Creating account..." : "Register"}
        </button>

        <p className="text-center mt-6 text-gray-600">
          Already registered?{" "}
          <Link
            to="/login"
            className="text-violet-700 font-bold hover:underline"
          >
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}

export default Register;
