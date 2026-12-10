import React from "react";
import paw from "../../Images/paws.png";
import "../style/Common.css";

// Loading / empty / error block in the shop's style.
export default function StatusMessage({ type = "info", title, children, action }) {
  return (
    <div className={`status-message status-${type}`} role={type === "error" ? "alert" : "status"}>
      <img
        className={type === "loading" ? "status-paw spinning" : "status-paw"}
        src={paw}
        alt=""
      />
      {title && <h2>{title}</h2>}
      {children && <div className="status-body">{children}</div>}
      {action}
    </div>
  );
}
