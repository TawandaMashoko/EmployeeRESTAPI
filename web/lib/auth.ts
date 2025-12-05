export type User = { id: string; email: string; role: "admin" | "user" } | null;

export const auth = {
  get token() {
    return typeof window === "undefined" ? null : localStorage.getItem("token");
  },
  set token(v: string | null) {
    if (typeof window === "undefined") return;
    v ? localStorage.setItem("token", v) : localStorage.removeItem("token");
  },

  get user(): User {
    if (typeof window === "undefined") return null;
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  },
  set user(u: User) {
    if (typeof window === "undefined") return;
    u ? localStorage.setItem("user", JSON.stringify(u)) : localStorage.removeItem("user");
  },

  logout() {
    this.token = null;
    this.user = null;
  }
};
