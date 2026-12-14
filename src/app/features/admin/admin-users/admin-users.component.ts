
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  UserService,
  ManagedUser,
  CreateUserRequest,
  UpdateUserRequest
} from '../../../core/services/user.service';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-users.component.html',
  styleUrl: './admin-users.component.css'
})
export class AdminUsersComponent implements OnInit {
  private userService = inject(UserService);

  users: ManagedUser[] = [];

  loading = false;
  submitting = false;
  errorMessage = '';
  successMessage = '';

  showForm = false;
  editingUserId: number | null = null;

  userForm: CreateUserRequest = {
    name: '',
    email: '',
    password: '',
    age: undefined
  };

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.errorMessage = '';

    this.userService.getUsers(1, 100).subscribe({
      next: response => {
        this.users = response.data || [];
        this.loading = false;
      },
      error: error => {
        this.errorMessage =
          error.error?.error?.message || 'Failed to load users.';
        this.loading = false;
      }
    });
  }

  openAddForm(): void {
    this.editingUserId = null;
    this.userForm = {
      name: '',
      email: '',
      password: '',
      age: undefined
    };
    this.showForm = true;
    this.errorMessage = '';
    this.successMessage = '';
  }

  openEditForm(user: ManagedUser): void {
    this.editingUserId = user.id;

    this.userForm = {
      name: user.name,
      email: user.email,
      password: '',
      age: user.age ?? undefined
    };

    this.showForm = true;
    this.errorMessage = '';
    this.successMessage = '';
  }

  closeForm(): void {
    this.showForm = false;
    this.editingUserId = null;
  }

  saveUser(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.userForm.name.trim() || !this.userForm.email.trim()) {
      this.errorMessage = 'Name and email are required.';
      return;
    }

    if (
      this.editingUserId === null &&
      !this.userForm.password.trim()
    ) {
      this.errorMessage = 'Password is required for a new user.';
      return;
    }

    this.submitting = true;

    if (this.editingUserId !== null) {
      const updateData: UpdateUserRequest = {
        name: this.userForm.name,
        email: this.userForm.email,
        age: this.userForm.age
      };

      this.userService.updateUser(
        this.editingUserId,
        updateData
      ).subscribe({
        next: response => {
          this.successMessage =
            response.message || 'User updated successfully.';
          this.submitting = false;
          this.closeForm();
          this.loadUsers();
        },
        error: error => {
          this.errorMessage =
            error.error?.error?.message || 'Failed to update user.';
          this.submitting = false;
        }
      });

      return;
    }

    this.userService.createUser(this.userForm).subscribe({
      next: response => {
        this.successMessage =
          response.message || 'User created successfully.';
        this.submitting = false;
        this.closeForm();
        this.loadUsers();
      },
      error: error => {
        this.errorMessage =
          error.error?.error?.message || 'Failed to create user.';
        this.submitting = false;
      }
    });
  }

  toggleUserStatus(user: ManagedUser): void {
    const updateData: UpdateUserRequest = {
      isActive: !user.isActive
    };

    this.userService.updateUser(user.id, updateData).subscribe({
      next: () => {
        this.successMessage = 'User status updated successfully.';
        this.loadUsers();
      },
      error: error => {
        this.errorMessage =
          error.error?.error?.message || 'Failed to update user status.';
      }
    });
  }

  deleteUser(user: ManagedUser): void {
    if (
      !confirm(`Are you sure you want to delete ${user.name}?`)
    ) {
      return;
    }

    this.userService.deleteUser(user.id).subscribe({
      next: () => {
        this.successMessage = 'User deleted successfully.';
        this.loadUsers();
      },
      error: error => {
        this.errorMessage =
          error.error?.error?.message || 'Failed to delete user.';
      }
    });
  }
}
