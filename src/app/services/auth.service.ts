import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, filter, map, shareReplay, take, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

interface LoginResponse {
  success: boolean;
  message?: string;
}

/**
 * Session state is owned by the API (HttpOnly cookie). The frontend only
 * mirrors it for UI purposes; every write is verified server-side.
 */
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly authUrl = `${environment.apiUrl}auth`;
  // null = not yet known
  private isAuthenticatedSubject = new BehaviorSubject<boolean | null>(null);
  private sessionCheck$: Observable<boolean> | null = null;

  constructor(private http: HttpClient) {
    this.checkSession().subscribe();
  }

  /** Ask the API whether the current session cookie is valid. */
  checkSession(): Observable<boolean> {
    if (!this.sessionCheck$) {
      this.sessionCheck$ = this.http
        .get<{ authenticated: boolean }>(`${this.authUrl}/me`)
        .pipe(
          map((res) => !!res.authenticated),
          catchError(() => of(false)),
          tap((isAuth) => this.isAuthenticatedSubject.next(isAuth)),
          shareReplay(1)
        );
    }
    return this.sessionCheck$;
  }

  login(username: string, password: string): Observable<boolean> {
    return this.http
      .post<LoginResponse>(`${this.authUrl}/login`, { username, password })
      .pipe(
        map((res) => !!res.success),
        catchError(() => of(false)),
        tap((isValid) => {
          this.sessionCheck$ = null;
          this.isAuthenticatedSubject.next(isValid);
        })
      );
  }

  logout(): void {
    this.http.post(`${this.authUrl}/logout`, {}).pipe(catchError(() => of(null))).subscribe();
    this.clearSession();
  }

  /** Drop local session state (e.g. after the API answered 401). */
  clearSession(): void {
    this.sessionCheck$ = null;
    this.isAuthenticatedSubject.next(false);
  }

  /** Emits the current auth state, waiting for the initial server check. */
  isAuthenticated(): Observable<boolean> {
    return this.isAuthenticatedSubject.asObservable().pipe(
      filter((v): v is boolean => v !== null)
    );
  }

  /** One-shot: resolves once the server has answered. */
  isAuthenticatedOnce(): Observable<boolean> {
    return this.isAuthenticated().pipe(take(1));
  }
}
