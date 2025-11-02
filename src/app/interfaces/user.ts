export interface User {
id?: string;
  username: string;
  email?: string;
  password: string;
  role: string;
  islocked?: boolean;
  permissions: string[];
}

export const USERS: User[] = [
    
]
