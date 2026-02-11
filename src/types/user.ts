export interface User {
  id: string;
  userName: string;
  role: string;
}

export interface AuthUser extends User {
  token: string;
}