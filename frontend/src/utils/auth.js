import api, { apiMessage } from "../services/api";

// SIGNUP
export async function signupUser(name, email, organization, password) {
  if (!name || !email || !password) {
    throw new Error("Please fill in all required fields.");
  }

  try {
    const { data } = await api.post("/auth/register", { name, email, organization, password });
    return data.user;
  } catch (error) {
    throw new Error(apiMessage(error, "Unable to create your account."), { cause: error });
  }
}

export async function loginUser(email, password, remember = true) {
  try {
    const { data } = await api.post("/auth/login", { email, password, remember });
    return data.user;
  } catch (error) {
    throw new Error(apiMessage(error, "Unable to log in."), { cause: error });
  }
}

export function logoutUser() {
  return api.post("/auth/logout");
}
