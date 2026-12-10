import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./style/SignUp.css";
import "./style/Common.css";
import cat from "../Images/sign-up-img.webp";
import { api } from "../utils/api";
import { apiAuth } from "../utils/url";
import { useAuth } from "../context/AuthContext";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9]{10}$/;

const FIELDS = [
  { name: "name", type: "text", placeholder: "Name", autoComplete: "name" },
  { name: "email", type: "email", placeholder: "Email", autoComplete: "email" },
  { name: "number", type: "tel", placeholder: "Phone number", autoComplete: "tel", inputMode: "numeric", maxLength: 10 },
  { name: "address", type: "text", placeholder: "Address", autoComplete: "street-address" },
  { name: "password", type: "password", placeholder: "Password", autoComplete: "new-password" },
  { name: "confirmPassword", type: "password", placeholder: "Confirm Password", autoComplete: "new-password" },
];

function validate(f) {
  const e = {};
  if (!f.name.trim()) e.name = "Please enter your name.";
  if (!EMAIL_RE.test(f.email.trim())) e.email = "Please enter a valid email address.";
  if (!PHONE_RE.test(f.number.trim())) e.number = "Phone number must be 10 digits.";
  if (!f.address.trim()) e.address = "Please enter your address.";
  if (f.password.length < 6) e.password = "Password must be at least 6 characters.";
  if (f.confirmPassword !== f.password) e.confirmPassword = "Passwords do not match!";
  return e;
}

function SignUp() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    number: "",
    address: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData({ ...formData, [name]: value });
    setErrors((er) => ({ ...er, [name]: undefined }));
    setError("");
  };

  const handleSignUp = async (event) => {
    event.preventDefault();
    const found = validate(formData);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      await api.post(apiAuth.SignUp, {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        phone: formData.number.trim(),
        address: formData.address.trim(),
      });
      // Log the new customer straight in.
      await login(formData.email.trim(), formData.password);
      const from = location.state?.from;
      navigate(from ? `${from.pathname}${from.search || ""}` : "/", { replace: true });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <div className="sign-up">
      <form className="sign-up-form" onSubmit={handleSignUp} noValidate>
        <h1>Sign Up</h1>

        {error && (
          <div className="error-message form-error" role="alert">
            {error}
          </div>
        )}

        {FIELDS.map(({ name, ...props }) => (
          <React.Fragment key={name}>
            <label htmlFor={`su-${name}`} className="visually-hidden">
              {props.placeholder}
            </label>
            <input
              id={`su-${name}`}
              name={name}
              value={formData[name]}
              onChange={handleChange}
              aria-invalid={!!errors[name]}
              aria-describedby={errors[name] ? `su-${name}-err` : undefined}
              required
              {...props}
            />
            {errors[name] && (
              <p className="field-error" id={`su-${name}-err`}>
                {errors[name]}
              </p>
            )}
          </React.Fragment>
        ))}

        <button type="submit" disabled={submitting}>
          {submitting ? "Creating account…" : "Sign Up"}
        </button>

        <Link to="/login" state={location.state}>
          Already have an Account? Login
        </Link>
      </form>
      <img className="sign-up-img" src={cat} alt="" />
    </div>
  );
}

export default SignUp;
