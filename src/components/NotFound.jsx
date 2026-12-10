import React from "react";
import { Link } from "react-router-dom";
import StatusMessage from "./common/StatusMessage";

export default function NotFound() {
  return (
    <StatusMessage
      title="Page not found"
      action={
        <Link className="btn-primary" to="/">
          Back to home
        </Link>
      }
    >
      We sniffed everywhere but couldn't find this page.
    </StatusMessage>
  );
}
