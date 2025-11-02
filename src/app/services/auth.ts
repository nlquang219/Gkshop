import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, map, Observable, of } from 'rxjs';
export type UserRole = 'admin' | 'employee' | 'user';
export interface User {
  id: string;
  fullname: string;
  username: string;
  email: string;
  password: string;
  role: UserRole;
  phone?: string;
  address?: string;
}
@Injectable({
  providedIn: 'root'
})

export class AuthService {
  private userKey = 'currentUser';
  private baseUrl = 'http://localhost:3000/users'; // hoặc /users tùy API
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  currentUser$ = this.currentUserSubject.asObservable();
  constructor(private http: HttpClient) {}

  login(username: string, password: string): Observable<User | null> {
    return this.http.get<User[]>(`${this.baseUrl}?username=${username}`).pipe(
      map(users => {
        const user = users.find(u => !u.password || u.password === password);
        if (user) {
          this.currentUserSubject.next(user);
          return user;
        }
        return null;
      }),
      catchError(() => of(null))
    );
  }
  register(newUser: Omit<User, 'id'>): Observable<User> {
    const user: User = { ...newUser, id: Date.now().toString() };
    return this.http.post<User>(this.baseUrl, user).pipe(
      map(u => {
        this.currentUserSubject.next(u);
        return u;
      })
    );
  }

  logout() {
    this.currentUserSubject.next(null);
  }

getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  getUserRole(): UserRole | null {
    return this.currentUserSubject.value?.role || null;
  }

  isLoggedIn(): boolean {
    return !!this.currentUserSubject.value;
  }
}