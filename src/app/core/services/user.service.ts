
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ManagedUser {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'user';
  isActive: boolean;
  isVerified: boolean;
  age?: number | null;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateUserRequest {
  name: string;
  email: string;
  password: string;
  age?: number;
}

export interface UpdateUserRequest {
  name?: string;
  email?: string;
  age?: number;
  isActive?: boolean;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface UserApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  meta?: PaginationMeta;
  error?: {
    code: string;
    message: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/users`;

  // GET ALL USERS
  getUsers(
    page = 1,
    limit = 10,
    sort = 'createdAt',
    order: 'ASC' | 'DESC' = 'DESC'
  ): Observable<UserApiResponse<ManagedUser[]>> {

    const params = new HttpParams()
      .set('page', page)
      .set('limit', limit)
      .set('sort', sort)
      .set('order', order);

    return this.http.get<UserApiResponse<ManagedUser[]>>(
      this.apiUrl,
      { params }
    );
  }

  // GET USER BY ID
  getUserById(id: number): Observable<UserApiResponse<ManagedUser>> {
    return this.http.get<UserApiResponse<ManagedUser>>(
      `${this.apiUrl}/${id}`
    );
  }

  // CREATE USER
  createUser(
    data: CreateUserRequest
  ): Observable<UserApiResponse<ManagedUser>> {
    return this.http.post<UserApiResponse<ManagedUser>>(
      this.apiUrl,
      data
    );
  }

  // UPDATE USER
  updateUser(
    id: number,
    data: UpdateUserRequest
  ): Observable<UserApiResponse<ManagedUser>> {
    return this.http.put<UserApiResponse<ManagedUser>>(
      `${this.apiUrl}/${id}`,
      data
    );
  }

  // DELETE USER
  deleteUser(id: number): Observable<UserApiResponse<null>> {
    return this.http.delete<UserApiResponse<null>>(
      `${this.apiUrl}/${id}`
    );
  }
}
