
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Register = () => {
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    try {
      await register(name, email, password);
      navigate("/dashboard");
    } catch (err: unknown) {
      if (typeof err === "object" && err !== null && "response" in err) {
        const response = (err as {
          response?: { data?: { message?: string } };
        }).response;

        setError(response?.data?.message || "Registration failed.");
      } else {
        setError("Unable to register. Please try again.");
      }
    }
  };

  const inputClass =
    "w-full rounded-lg border border-charcoal-800 bg-charcoal-800 p-3 text-white outline-none placeholder:text-gray-400 focus:border-aurora-400 focus:ring-2 focus:ring-aurora-400/20";

  return (
    <main className="flex min-h-screen items-center justify-center bg-charcoal-950 px-4 py-10 text-white">
      <section className="w-full max-w-md rounded-2xl border border-charcoal-800 bg-charcoal-900 p-8 shadow-xl">
        <div className="mb-8 text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-aurora-400">
            TicketHub
          </p>
          <h1 className="mt-3 text-3xl font-bold">Create Account</h1>
          <p className="mt-2 text-gray-400">
            Register to discover and book events.
          </p>
        </div>

        {error && (
          <div role="alert" className="mb-5 rounded-lg border border-red-500/40 bg-charcoal-800 p-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="name" className="mb-2 block text-sm text-gray-300">
              Full Name
            </label>
            <input
              id="name"
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="email" className="mb-2 block text-sm text-gray-300">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block text-sm text-gray-300">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password"
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-aurora-400 px-5 py-3 font-semibold text-charcoal-950 transition hover:bg-aurora-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Creating Account..." : "Register"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-400">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-aurora-400 hover:text-aurora-500">
            Login
          </Link>
        </p>
      </section>
    </main>
  );
};

export default Register;
