// Backend base URL. Override per environment with REACT_APP_API_URL
// (e.g. in Vercel project settings or a local .env file).
const domain = (
  process.env.REACT_APP_API_URL || "https://petshop-backend-4fxk.onrender.com"
).replace(/\/+$/, "");

export { domain };
