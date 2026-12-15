import React from "react";
import "./style/Home.css";
import bgImg from "../Images/home-page-image.webp";
import paw from "../Images/paws.png";
import { Card } from "./Card";
import aboutimg1 from "../Images/about-img1.jpg";
import aboutimg2 from "../Images/about-img2.jpg";
import { useCatalog } from "../context/CatalogContext";
import DemoBanner from "./common/DemoBanner";
import StatusMessage from "./common/StatusMessage";
import useNewsletter from "./common/useNewsletter";

// The same six products the original Home page featured, now taken from the
// live catalogue so "Shop Now" opens a real, purchasable product.
const HIGHLIGHTS = ["Dog Collar", "Cat Scratching Post", "Dog Sweater"];
const LATEST = ["Cat Tunnel Toy", "Dog Training Pads", "Pet Carrier Backpack"];

function ProductRow({ names, offset }) {
  const { products, status } = useCatalog();
  if (status === "loading") {
    return <StatusMessage type="loading" title="Fetching our favourites…" />;
  }
  let list = names.map((n) => products.find((p) => p.name === n)).filter(Boolean);
  // If the catalogue changed, fall back to other products so the row isn't empty.
  if (list.length < names.length) {
    list = products.slice(offset, offset + names.length);
  }
  if (!list.length) return null;
  return (
    <div className="products">
      {list.map((product) => (
        <Card key={product._id} product={product} />
      ))}
    </div>
  );
}

const Home = () => {
  const newsletter = useNewsletter();

  return (
    <>
      <div className="home-top">
        <div className="center-text">
          <h1 className="headline">
            Buy Something Pawsome <img className="paw-img" src={paw} alt="" />
          </h1>
          <img
            className="home-top-img"
            src={bgImg}
            alt="A curious dog peeking over the edge"
            fetchpriority="high"
          />
        </div>
      </div>

      <DemoBanner />

      <section className="highlights">
        <h1>Highlights</h1>
        <ProductRow names={HIGHLIGHTS} offset={0} />
      </section>

      <hr />
      <section className="subscribe" aria-labelledby="subscribe-heading">
        <h2 className="subscribe-heading" id="subscribe-heading">
          Subscribe to our newsletter <img style={{ height: "2rem" }} src={paw} alt="" />
        </h2>
        <form className="subscribe-form" onSubmit={newsletter.submit} noValidate>
          <label htmlFor="home-newsletter" className="visually-hidden">
            Email address
          </label>
          <input
            id="home-newsletter"
            type="email"
            autoComplete="email"
            placeholder="Enter your email"
            value={newsletter.email}
            onChange={(e) => newsletter.setEmail(e.target.value)}
            aria-invalid={newsletter.status === "error"}
            aria-describedby="home-newsletter-msg"
          />
          <button type="submit" disabled={newsletter.status === "sending"}>
            {newsletter.status === "sending" ? "Subscribing…" : "Subscribe"}
          </button>
        </form>
        <p
          id="home-newsletter-msg"
          className={newsletter.status === "error" ? "field-error" : "subscribe-success"}
          aria-live="polite"
        >
          {newsletter.message}
        </p>
      </section>
      <hr />

      <section className="updates">
        <h1>Latest Updates</h1>
        <ProductRow names={LATEST} offset={3} />
      </section>

      <section className="about">
        <h1>About Us</h1>
        <p>
          <img style={{ height: "2rem" }} src={paw} alt="I" />t is a long
          established fact that a reader will be distracted by the readable
          content of a page when looking at its layout. The point of using Lorem
          Ipsum is that it has a more-or-less normal distribution of letters, as
          opposed to using 'Content here, content here', making it look like
          readable English. Many desktop publishing packages and web page
          editors now use Lorem Ipsum as their default model text, and a search
          for 'lorem ipsum' will uncover many web sites still in their infancy.{" "}
          <img style={{ height: "2rem" }} src={paw} alt="" />
        </p>
        <div className="about-img">
          <img className="aboutimg1" src={aboutimg1} alt="A pug resting on a bed" loading="lazy" />
          <img className="aboutimg2" src={aboutimg2} alt="A cat giving a high five" loading="lazy" />
        </div>
      </section>
    </>
  );
};

export default Home;
