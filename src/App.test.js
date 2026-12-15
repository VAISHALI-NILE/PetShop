import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

// Simulate the live store API being unreachable: the app must fall back to
// the labelled demo catalogue instead of showing an empty page.
jest.mock("./utils/api", () => {
  class ApiError extends Error {
    constructor(message, status) {
      super(message);
      this.status = status;
    }
  }
  const fail = () => Promise.reject(new ApiError("Can't reach the store right now.", 0));
  return {
    ApiError,
    TOKEN_KEY: "token",
    AUTH_EXPIRED_EVENT: "petshop:auth-expired",
    request: fail,
    api: { get: fail, post: fail, put: fail, delete: fail },
  };
});

beforeEach(() => {
  localStorage.clear();
  window.history.pushState({}, "", "/");
  window.scrollTo = jest.fn();
});

test("home page shows the original sections with demo products when the API is down", async () => {
  render(<App />);
  expect(screen.getByRole("heading", { name: /buy something pawsome/i })).toBeInTheDocument();
  expect(await screen.findByText(/demo catalogue/i)).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Highlights" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Dog Collar" })).toHaveAttribute("href", "/product/demo-1");
});

test("searching from the nav bar filters the product list", async () => {
  render(<App />);
  const search = screen.getAllByRole("searchbox", { name: /search products/i })[0];
  userEvent.type(search, "collar{enter}");
  expect(await screen.findByRole("heading", { name: "Our Products" })).toBeInTheDocument();
  await waitFor(() => expect(screen.getByText(/1 product/)).toBeInTheDocument());
  expect(screen.getByRole("link", { name: "Dog Collar" })).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "Bird Cage" })).not.toBeInTheDocument();
});

test("category filter and empty state", async () => {
  window.history.pushState({}, "", "/products?q=nothing-matches");
  render(<App />);
  expect(await screen.findByText(/no products found/i)).toBeInTheDocument();
  userEvent.click(screen.getByRole("button", { name: /show all products/i }));
  expect(await screen.findByRole("link", { name: "Bird Cage" })).toBeInTheDocument();
  userEvent.selectOptions(screen.getByLabelText("Category"), "Clothing");
  await waitFor(() => expect(screen.queryByRole("link", { name: "Bird Cage" })).not.toBeInTheDocument());
  expect(screen.getByRole("link", { name: "Dog Sweater" })).toBeInTheDocument();
});

test("demo products cannot be added to the cart", async () => {
  window.history.pushState({}, "", "/product/demo-1");
  render(<App />);
  expect(await screen.findByRole("heading", { level: 1, name: "Dog Collar" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /add to cart/i })).toBeDisabled();
  expect(screen.getByRole("button", { name: /buy now/i })).toBeDisabled();
  expect(screen.getByText(/this is a demo product/i)).toBeInTheDocument();
});

test("cart, checkout and profile require login", async () => {
  for (const path of ["/cart", "/checkout", "/profile"]) {
    window.history.pushState({}, "", path);
    const { unmount } = render(<App />);
    expect(await screen.findByRole("heading", { name: "Login" })).toBeInTheDocument();
    unmount();
  }
});

test("login validates input and shows API errors", async () => {
  window.history.pushState({}, "", "/login");
  render(<App />);
  const button = await screen.findByRole("button", { name: "Login" });
  userEvent.click(button);
  expect(await screen.findByText(/please fill in both fields/i)).toBeInTheDocument();
  userEvent.type(screen.getByPlaceholderText("Email"), "a@b.co");
  userEvent.type(screen.getByPlaceholderText("Password"), "secret1");
  userEvent.click(button);
  expect(await screen.findByText(/can't reach the store/i)).toBeInTheDocument();
});

test("sign-up validates every field", async () => {
  window.history.pushState({}, "", "/sign-up");
  render(<App />);
  userEvent.click(await screen.findByRole("button", { name: "Sign Up" }));
  expect(await screen.findByText(/please enter your name/i)).toBeInTheDocument();
  expect(screen.getByText(/phone number must be 10 digits/i)).toBeInTheDocument();
  expect(screen.getByText(/at least 6 characters/i)).toBeInTheDocument();
});

test("unknown routes show a 404 page", async () => {
  window.history.pushState({}, "", "/does-not-exist");
  render(<App />);
  expect(await screen.findByText(/page not found/i)).toBeInTheDocument();
});
