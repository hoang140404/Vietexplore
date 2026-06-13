export const loginUser = async ({ email, password }) => {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Đăng nhập không thành công");
  }

  return data.data;
};

export const registerUser = async ({ full_name, email, phone, password }) => {
  const response = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ full_name, email, phone, password })
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Đăng ký không thành công");
  }

  return data.data;
};

export const updateUserProfile = async (token, profile) => {
  const response = await fetch("/api/auth/profile", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(profile)
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Cập nhật thông tin không thành công");
  }

  return data.data;
};

export const changeUserPassword = async (token, passwordData) => {
  const response = await fetch("/api/auth/change-password", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(passwordData)
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Đổi mật khẩu không thành công");
  }

  return data.data;
};

export const getUserProfile = async (token) => {
  const response = await fetch("/api/auth/profile", {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Không thể kiểm tra phiên đăng nhập");
  }

  return data.data;
};

export const saveAuthSession = ({ token, user }) => {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
};

export const getAuthSession = () => {
  try {
    return {
      token: localStorage.getItem("token"),
      user: JSON.parse(localStorage.getItem("user"))
    };
  } catch {
    return {
      token: localStorage.getItem("token"),
      user: null
    };
  }
};

export const clearAuthSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};
