import React from "react";
import { formatPrice, unitPrice } from "../../utils/format";

// Shows the price after discount, with the original price struck through.
export default function Price({ product, className = "price", as: Tag = "p" }) {
  const discounted = unitPrice(product);
  const hasDiscount = product.discount > 0 && discounted < product.price;
  return (
    <Tag className={className}>
      {formatPrice(discounted)}
      {hasDiscount && (
        <>
          <span className="price-original">
            <span className="visually-hidden">was </span>
            {formatPrice(product.price)}
          </span>
          <span className="price-off">{product.discount}% off</span>
        </>
      )}
    </Tag>
  );
}
