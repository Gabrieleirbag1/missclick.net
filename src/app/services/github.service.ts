import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface GithubStats {
  profile: { public_repos: number; total_private_repos?: number };
  stars: number;
  commits: number;
  pullRequests: number;
  issues: number;
  followers: number;
}

/**
 * GitHub stats are computed server-side so the GitHub token never
 * reaches the browser.
 */
@Injectable({
  providedIn: 'root',
})
export class GithubService {
  private readonly statsUrl = `${environment.apiUrl}github/stats`;

  constructor(private http: HttpClient) {}

  getAllStats(): Observable<GithubStats> {
    return this.http.get<GithubStats>(this.statsUrl);
  }
}
