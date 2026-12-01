import { Injectable } from '@angular/core';
import { Observable } from "rxjs";
import { Project } from "../models/projects.model";
import { HttpClient } from "@angular/common/http";
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AdminProjectService {
    private readonly apiUrl = `${environment.apiUrl}projects`;

    constructor(private http: HttpClient) {}

    getProjects(): Observable<Project[]> {
        return this.http.get<Project[]>(this.apiUrl);
    }

    /** Zip archive: projects.json + images/ (re-importable with insert.py) */
    exportProjects(): Observable<Blob> {
        return this.http.get(`${this.apiUrl}/export`, { responseType: 'blob' });
    }

    getProject(id: string): Observable<Project> {
        return this.http.get<Project>(`${this.apiUrl}/${id}`);
    }

    setProjectFormData(project: Project, gridImage: File | null, listImage: File | null): FormData{
        const formData = new FormData();
            
        formData.append('projectData', JSON.stringify(project));
        
        if (gridImage) {
            formData.append('gridImage', gridImage);
        }
        
        if (listImage) {
            formData.append('listImage', listImage);
        }

        return formData;
    }

    addProject(project: Project, gridImage: File | null, listImage: File | null): Observable<Project> {
        const formData = this.setProjectFormData(project, gridImage, listImage);
        return this.http.post<Project>(this.apiUrl, formData);
    }

    updateProject(id: string, project: Project, gridImage: File | null, listImage: File | null): Observable<Project> {
        const formData = this.setProjectFormData(project, gridImage, listImage);
        return this.http.put<Project>(`${this.apiUrl}/${id}`, formData);
    }

    deleteProject(id: string): Observable<Project> {
        return this.http.delete<Project>(`${this.apiUrl}/${id}`);
    }
}