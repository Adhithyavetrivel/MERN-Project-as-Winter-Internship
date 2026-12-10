export default {
  origin(origin, callback) {
    const allowedOrigin = process.env.FRONTEND_ORIGIN || "http://localhost:5173";
    if (origin && origin !== allowedOrigin) {
      return callback(Object.assign(new Error("Origin is not allowed."), { status: 403 }));
    }
    callback(null, Boolean(origin));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type"]
};
