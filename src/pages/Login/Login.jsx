import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import Icon from "../../icons/Icon.jsx";
import Checkbox from "../../components/ui/Checkbox/Checkbox.jsx";
import useAuth from "../../hooks/useAuth.js";
import wordmark from "../../assets/kribble-wordmark.png";
import illustration from "../../assets/login-illustration.png";
import "./Login.css";

const features = [
  {
    id: "overview",
    icon: "barChart",
    title: "Operational Overview",
    body: "Real-time insights and analytics across all centers.",
  },
  {
    id: "workflow",
    icon: "fileCheck",
    title: "Task & Workflow Management",
    body: "Track tasks, approvals and daily operations with complete visibility.",
  },
  {
    id: "support",
    icon: "headset",
    title: "Support & Issue Resolution",
    body: "Handle queries, resolve issues and ensure smooth operations.",
  },
];

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  const destination = location.state?.from?.pathname || "/";

  const validate = () => {
    const next = {};
    if (!email.trim()) next.email = "Enter your email address.";
    else if (!emailPattern.test(email.trim())) next.email = "That doesn't look like a valid email.";

    if (!password) next.password = "Enter your password.";

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setNotice("");
    if (!validate()) return;

    setLoading(true);
    try {
      await signIn({ email, password, remember });
      navigate(destination, { replace: true });
    } catch (caught) {
      // The API already writes messages meant for a human ("Incorrect email
      // or password.", "This console is for Kribble operations staff only.").
      // Showing our own generic line instead would hide why it failed.
      setErrors({ form: caught?.message || "We couldn't sign you in. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  // Already signed in? Skip the form entirely.
  if (user) return <Navigate to={destination} replace />;

  return (
    <div className="login">
      <div className="login__frame">
        <div className="login__body">
          {/* ---------- Brand side ---------- */}
          <section className="login__intro">
            <div className="login__brand">
              <img src={wordmark} alt="Kribble" className="login__logo" />
            </div>

            <p className="login__badge">
              <Icon name="star" size={13} />
              #1 Platform for Daycare
            </p>

            <h1 className="login__title">
              Welcome to
              <br />
              <em>Kribble</em> Operations
            </h1>

            <p className="login__lede">
              Manage, monitor and empower daycare centers from one intelligent operations hub.
            </p>

            <ul className="login__features">
              {features.map((feature) => (
                <li key={feature.id}>
                  <span className="login__feature-icon">
                    <Icon name={feature.icon} size={19} />
                  </span>
                  <div>
                    <h2>{feature.title}</h2>
                    <p>{feature.body}</p>
                  </div>
                </li>
              ))}
            </ul>

            <img src={illustration} alt="" className="login__art" />
          </section>

          {/* ---------- Form side ---------- */}
          <section className="login__form-side">
            <form className="login__card" onSubmit={handleSubmit} noValidate>
              <span className="login__seal">
                <Icon name="shieldCheck" size={22} />
              </span>

              <h2 className="login__card-title">
                Log in to <em>Kribble</em> Operations
              </h2>
              <p className="login__card-sub">Enter your credentials to access the operations dashboard.</p>

              <div className="login__field">
                <label htmlFor="login-email">Email Address</label>
                <div className={`login__input ${errors.email ? "has-error" : ""}`.trim()}>
                  <Icon name="mail" size={17} />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="username"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    aria-invalid={Boolean(errors.email)}
                  />
                </div>
                {errors.email ? (
                  <span className="login__error" role="alert">
                    {errors.email}
                  </span>
                ) : null}
              </div>

              <div className="login__field">
                <label htmlFor="login-password">Password</label>
                <div className={`login__input ${errors.password ? "has-error" : ""}`.trim()}>
                  <Icon name="lock" size={17} />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    aria-invalid={Boolean(errors.password)}
                  />
                  <button
                    type="button"
                    className="login__peek"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    <Icon name={showPassword ? "eyeOff" : "eye"} size={17} />
                  </button>
                </div>
                {errors.password ? (
                  <span className="login__error" role="alert">
                    {errors.password}
                  </span>
                ) : null}
              </div>

              <div className="login__row">
                <Checkbox
                  checked={remember}
                  onChange={setRemember}
                  label="Remember me"
                  text="Remember me"
                />
                <button
                  type="button"
                  className="login__forgot"
                  onClick={() => setNotice("Password resets are handled by your Super Admin.")}
                >
                  Forgot password?
                </button>
              </div>

              {errors.form ? (
                <p className="login__form-error" role="alert">
                  <Icon name="alertCircle" size={15} />
                  {errors.form}
                </p>
              ) : null}

              {notice ? (
                <p className="login__form-notice" role="status">
                  <Icon name="alertCircle" size={15} />
                  {notice}
                </p>
              ) : null}

              <button type="submit" className="login__submit" disabled={loading}>
                {loading ? (
                  <>
                    <span className="login__spinner" aria-hidden="true" />
                    Signing in...
                  </>
                ) : (
                  <>
                    <Icon name="arrowRight" size={17} />
                    Log In
                  </>
                )}
              </button>

              <div className="login__notice-box">
                <span className="login__notice-icon">
                  <Icon name="shieldCheck" size={17} />
                </span>
                <div>
                  <strong>This portal is strictly for operations admin.</strong>
                  <p>Unauthorized access is prohibited.</p>
                </div>
              </div>
            </form>
          </section>
        </div>

        <footer className="login__footer">© 2026 Kribble. All rights reserved.</footer>
      </div>
    </div>
  );
}
