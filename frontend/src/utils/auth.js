
export function loginUser(email, password) {
  if (!email || !password) {
    throw new Error("Email and password are required.");
  }

  const savedUser = JSON.parse(localStorage.getItem("pulseworks_user"));

  if (!savedUser || savedUser.email !== email || savedUser.password !== password) {
    throw new Error("Invalid email or password.");
  }

  localStorage.setItem("pulseworks_logged_in", "true");
  return savedUser;
}

export function signupUser(name, email, password) {
  if (!name || !email || !password) {
    throw new Error("Please fill in all fields.");
  }

  const user = { name, email, password };

  localStorage.setItem("pulseworks_user", JSON.stringify(user));
  localStorage.setItem("pulseworks_logged_in", "true");

  return user;
}

export function logoutUser() {
  localStorage.removeItem("pulseworks_logged_in");
}

export function isAuthenticated() {
  return localStorage.getItem("pulseworks_logged_in") === "true";
}
