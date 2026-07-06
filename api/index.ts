import app from "../server";

// Disable Vercel's default body parser so Express's `express.json()` works correctly without hanging.
export const config = {
  api: {
    bodyParser: false,
  },
};

export default app;
