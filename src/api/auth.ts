export interface LoginRequest {
  UserName: string;
  Password: string;
}

export interface LoginResponse {
  token: string;
  userId: string;
  role: string;
}
