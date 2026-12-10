import { useState } from "react";
import { api } from "../../utils/api";
import { apiAuth } from "../../utils/url";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Shared logic for the Home and footer newsletter forms.
export default function useNewsletter() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState({ status: "idle", message: "" });

  const submit = async (e) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setState({ status: "error", message: "Please enter a valid email address." });
      return;
    }
    setState({ status: "sending", message: "" });
    try {
      const res = await api.post(apiAuth.subscribe, { email: email.trim() });
      setState({ status: "success", message: res.message || "Thanks for subscribing!" });
      setEmail("");
    } catch (err) {
      setState({ status: "error", message: err.message });
    }
  };

  return {
    email,
    setEmail: (v) => {
      setEmail(v);
      if (state.status === "error") setState({ status: "idle", message: "" });
    },
    submit,
    ...state,
  };
}
