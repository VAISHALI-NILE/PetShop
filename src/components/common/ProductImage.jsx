import React, { useState } from "react";
import paw from "../../Images/paws.png";
import "../style/Common.css";

// Product photos come from third-party URLs. If one is missing or fails to
// load, show a neutral on-brand placeholder instead of a broken image (some
// dead links answer with a 1x1 pixel rather than an error, so tiny images
// count as failed too).
export default function ProductImage({ src, alt, className, eager = false }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span
        className={`image-fallback ${className || ""}`}
        role={alt ? "img" : undefined}
        aria-label={alt ? `${alt} (photo unavailable)` : undefined}
      >
        <img src={paw} alt="" />
        <span aria-hidden={!!alt}>Photo unavailable</span>
      </span>
    );
  }
  return (
    <img
      className={className}
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
      onLoad={(e) => {
        if (e.currentTarget.naturalWidth <= 2) setFailed(true);
      }}
    />
  );
}
