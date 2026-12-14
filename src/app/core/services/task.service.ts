
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Task {
  id: number;
  title: string;
  description?: string | null;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Pending' | 'In Progress' | 'Completed' | 'Done' | 'Disabled';
  dueDate?: string | null;
  userId?: number;
  user?: {
    id: number;
    name: string;
    email: string;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateTaskRequest {
  title: string;
  description?: string;
  priority: 'Low' | 'Medium' | 'High';
  dueDate?: string;
}

export interface AssignTaskRequest extends CreateTaskRequest {
  assignedUserId: number;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  priority?: 'Low' | 'Medium' | 'High';
  status?: 'Pending' | 'In Progress' | 'Completed' | 'Done' | 'Disabled';
  dueDate?: string | null;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/tasks`;

  // USER AND ADMIN: Get tasks available to the logged-in account
  getTasks(): Observable<ApiResponse<Task[]>> {
    return this.http.get<ApiResponse<Task[]>>(this.apiUrl);
  }

  // ADMIN: Get all tasks
  getAllAdminTasks(): Observable<ApiResponse<Task[]>> {
    return this.http.get<ApiResponse<Task[]>>(
      `${this.apiUrl}/admin/all`
    );
  }

  // USER AND ADMIN: Get one task
  getTask(id: number): Observable<ApiResponse<Task>> {
    return this.http.get<ApiResponse<Task>>(`${this.apiUrl}/${id}`);
  }

  // USER: Create own task
  createTask(data: CreateTaskRequest): Observable<ApiResponse<Task>> {
    return this.http.post<ApiResponse<Task>>(this.apiUrl, data);
  }

  // ADMIN: Assign task to a specific user
  assignTask(data: AssignTaskRequest): Observable<ApiResponse<Task>> {
    return this.http.post<ApiResponse<Task>>(
      `${this.apiUrl}/admin/assign`,
      data
    );
  }

  // USER AND ADMIN: Update task
  updateTask(
    id: number,
    data: UpdateTaskRequest
  ): Observable<ApiResponse<Task>> {
    return this.http.put<ApiResponse<Task>>(`${this.apiUrl}/${id}`, data);
  }

  // USER AND ADMIN: Delete task
  deleteTask(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.apiUrl}/${id}`);
  }
}
