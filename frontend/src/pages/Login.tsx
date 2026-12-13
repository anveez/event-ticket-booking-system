
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.message || "Login failed. Please try again.");
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-charcoal-950 via-charcoal-900 to-charcoal-950 px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-charcoal-800 bg-charcoal-900 p-8 shadow-[0_0_30px_var(--color-aurora-glow)]">
        <h1 className="text-center text-3xl font-bold text-aurora-400">
          Welcome Back
        </h1>
        <p className="mt-2 text-center text-gray-300">
          Sign in to your TicketHub account
        </p>

        {error && (
          <p role="alert" className="mt-5 rounded-lg border border-red-500/50 bg-red-950/40 p-3 text-sm text-red-300">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-medium text-white">
              Email address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg border border-charcoal-800 bg-charcoal-800 px-4 py-3 text-white outline-none placeholder:text-gray-400 focus:border-aurora-400 focus:ring-2 focus:ring-aurora-400/30"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-medium text-white">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full rounded-lg border border-charcoal-800 bg-charcoal-800 px-4 py-3 text-white outline-none placeholder:text-gray-400 focus:border-aurora-400 focus:ring-2 focus:ring-aurora-400/30"
              placeholder="Enter your password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-aurora-400 px-4 py-3 font-bold text-charcoal-950 transition hover:bg-aurora-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-300">
          Don't have an account?{" "}
          <Link to="/register" className="font-semibold text-aurora-400 hover:text-aurora-500">
            Register
          </Link>
        </p>
      </section>
    </main>
  );
};

export default Login;
