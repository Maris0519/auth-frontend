
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  TaskService,
  Task,
  AssignTaskRequest
} from '../../../core/services/task.service';
import {
  UserService,
  ManagedUser
} from '../../../core/services/user.service';

@Component({
  selector: 'app-admin-tasks',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-tasks.component.html',
  styleUrl: './admin-tasks.component.css'
})
export class AdminTasksComponent implements OnInit {
  private taskService = inject(TaskService);
  private userService = inject(UserService);

  tasks: Task[] = [];
  users: ManagedUser[] = [];

  loading = false;
  submitting = false;
  errorMessage = '';
  successMessage = '';

  taskForm: AssignTaskRequest = {
    title: '',
    description: '',
    priority: 'Medium',
    dueDate: '',
    assignedUserId: 0
  };

  ngOnInit(): void {
    this.loadTasks();
    this.loadUsers();
  }

  loadTasks(): void {
    this.loading = true;

    this.taskService.getAllAdminTasks().subscribe({
      next: response => {
        this.tasks = response.data || [];
        this.loading = false;
      },
      error: error => {
        this.errorMessage =
          error.error?.error?.message || 'Failed to load tasks.';
        this.loading = false;
      }
    });
  }

  loadUsers(): void {
    this.userService.getUsers(1, 100).subscribe({
      next: response => {
        this.users = (response.data || []).filter(
          user => user.role === 'user'
        );
      },
      error: () => {
        this.errorMessage = 'Failed to load users.';
      }
    });
  }

  assignTask(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.taskForm.title.trim()) {
      this.errorMessage = 'Task title is required.';
      return;
    }

    if (!this.taskForm.assignedUserId) {
      this.errorMessage = 'Please select a user.';
      return;
    }

    this.submitting = true;

    this.taskService.assignTask(this.taskForm).subscribe({
      next: response => {
        this.successMessage =
          response.message || 'Task assigned successfully.';

        this.taskForm = {
          title: '',
          description: '',
          priority: 'Medium',
          dueDate: '',
          assignedUserId: 0
        };

        this.submitting = false;
        this.loadTasks();
      },
      error: error => {
        this.errorMessage =
          error.error?.error?.message || 'Failed to assign task.';
        this.submitting = false;
      }
    });
  }

  deleteTask(id: number): void {
    if (!confirm('Are you sure you want to delete this task?')) {
      return;
    }

    this.taskService.deleteTask(id).subscribe({
      next: () => {
        this.successMessage = 'Task deleted successfully.';
        this.loadTasks();
      },
      error: error => {
        this.errorMessage =
          error.error?.error?.message || 'Failed to delete task.';
      }
    });
  }
}
