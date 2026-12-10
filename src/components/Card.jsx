import React from "react";
import { Link } from "react-router-dom";
import "./style/Card.css";
import "./style/Common.css";
import ProductImage from "./common/ProductImage";
import Price from "./common/Price";

export const Card = ({ product }) => {
  const to = `/product/${product._id}`;
  const outOfStock = !product.isDemo && product.stock === 0;

  return (
    <article className="card">
      <Link to={to} className="image-card" tabIndex={-1} aria-hidden="true">
        <ProductImage src={product.image} alt="" />
      </Link>
      <div className="card-info">
        <h2>
          <Link to={to} className="card-title">
            {product.name}
          </Link>
        </h2>
        <Price product={product} />
        {outOfStock && <p className="card-stock">Out of stock</p>}
        <p className="dis">{product.description}</p>
        <Link className="card-btn" to={to} aria-label={`Shop now: ${product.name}`}>
          Shop Now
        </Link>
      </div>
    </article>
  );
};

export default Card;
