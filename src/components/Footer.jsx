import React from "react";
import { Link } from "react-router-dom";
import "./style/Footer.css";
import "./style/Common.css";
import logo from "../Images/Logo/1.png";
import insta from "../Images/icons/instagram-logo.png";
import tweet from "../Images/icons/twitter.png";
import facebook from "../Images/icons/facebook.png";
import useNewsletter from "./common/useNewsletter";

const Footer = () => {
  const newsletter = useNewsletter();

  return (
    <footer>
      <hr />
      <div className="sub-footer">
        <div className="logo-socials">
          <Link to="/" aria-label="Little Paws home">
            <img className="logo" src={logo} alt="Little Paws" />
          </Link>
          {/* Social icons are decorative until real profile links exist. */}
          <ul aria-hidden="true">
            <li>
              <img className="socials" src={insta} alt="" />
            </li>
            <li>
              <img className="socials" src={tweet} alt="" />
            </li>
            <li>
              <img className="socials" src={facebook} alt="" />
            </li>
          </ul>
        </div>
        <div>
          <ul>
            <li>Blog</li>
            <li>FAQ's</li>
            <li>Contact Us</li>
            <li>Privacy Policy</li>
            <li>Terms And Conditions</li>
          </ul>
        </div>
        <div>
          <ul className="extra-links">
            <li>Rope Leads</li>
            <li>Rope Collar</li>
            <li>Collar Tags</li>
            <li>Cable Knits</li>
            <li>
              <Link to="/products?category=Toys">Dog Toys</Link>
            </li>
          </ul>
        </div>
        <div className="mail-form">
          <h2>Sign Up For Our Mailing List</h2>
          <form className="send-mail-from" onSubmit={newsletter.submit} noValidate>
            <label htmlFor="footer-newsletter" className="visually-hidden">
              Email address
            </label>
            <input
              id="footer-newsletter"
              type="email"
              autoComplete="email"
              placeholder="Enter Your Email"
              value={newsletter.email}
              onChange={(e) => newsletter.setEmail(e.target.value)}
              aria-invalid={newsletter.status === "error"}
              aria-describedby="footer-newsletter-msg"
            />
            <button type="submit" disabled={newsletter.status === "sending"}>
              {newsletter.status === "sending" ? "Sending…" : "Send"}
            </button>
            <p
              id="footer-newsletter-msg"
              className={newsletter.status === "error" ? "field-error" : "mail-success"}
              aria-live="polite"
            >
              {newsletter.message}
            </p>
          </form>
        </div>
      </div>
      <p className="copyright">Developed By Vaishali Nile &copy; Copyright 2024</p>
    </footer>
  );
};

export default Footer;
