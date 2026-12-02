import api, { apiMessage } from "../services/api";

// Save authentication details without storing the password.
function saveAuth(data, remember = true) {
  localStorage.removeItem("pulseworks_user");
  localStorage.removeItem("pulseworks_logged_in");
  localStorage.removeItem("pulseworks_token");
  localStorage.removeItem("pulseworks_user_data");

  sessionStorage.removeItem("pulseworks_token");
  sessionStorage.removeItem("pulseworks_user_data");

  const storage = remember ? localStorage : sessionStorage;

  storage.setItem("pulseworks_token", data.token);
  storage.setItem("pulseworks_user_data", JSON.stringify(data.user));

  return data.user;
}

// SIGNUP
export async function signupUser(name, email, organization, password) {
  if (!name || !email || !password) {
    throw new Error("Please fill in all required fields.");
  }

  try {
    const { data } = await api.post("/auth/register", { name, email, organization, password });
    return saveAuth(data);
  } catch (error) {
    throw new Error(apiMessage(error, "Unable to create your account."), { cause: error });
  }
}

export async function loginUser(email, password, remember = true) {
  try {
    const { data } = await api.post("/auth/login", { email, password });
    return saveAuth(data, remember);
  } catch (error) {
    throw new Error(apiMessage(error, "Unable to log in."), { cause: error });
  }
}

// LOGOUT
export function logoutUser() {
  localStorage.removeItem("pulseworks_token");
  localStorage.removeItem("pulseworks_user_data");
  sessionStorage.removeItem("pulseworks_token");
  sessionStorage.removeItem("pulseworks_user_data");
}

// CHECK AUTHENTICATION
export function isAuthenticated() {
  return Boolean(
    localStorage.getItem("pulseworks_token") ||
    sessionStorage.getItem("pulseworks_token")
  );
}

// GET CURRENT USER
export function getCurrentUser() {
  const userData =
    localStorage.getItem("pulseworks_user_data") ||
    sessionStorage.getItem("pulseworks_user_data");

  return userData ? JSON.parse(userData) : null;
}

// GET JWT TOKEN
export function getAuthToken() {
  return (
    localStorage.getItem("pulseworks_token") ||
    sessionStorage.getItem("pulseworks_token")
  );
}
