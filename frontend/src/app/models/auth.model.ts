import { User } from './user.model';

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  user: User;
}