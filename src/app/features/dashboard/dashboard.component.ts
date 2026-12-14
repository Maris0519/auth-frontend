
import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import {
  TaskService,
  Task,
  CreateTaskRequest
} from '../../core/services/task.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  private authService = inject(AuthService);
  private taskService = inject(TaskService);

  currentUser = this.authService.currentUser;
  isLoggedIn = this.authService.isLoggedIn;

  tasks = signal<Task[]>([]);
  loading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  showForm = signal(false);
  editingTaskId = signal<number | null>(null);

  title = '';
  description = '';
  priority: 'Low' | 'Medium' | 'High' = 'Medium';
  dueDate = '';

  searchTerm = signal('');
  selectedFilter = signal('All');

  totalTasks = computed(() => this.tasks().length);

  pendingTasks = computed(
    () => this.tasks().filter(task => task.status === 'Pending').length
  );

  completedTasks = computed(
    () => this.tasks().filter(task => task.status === 'Completed').length
  );

  filteredTasks = computed(() => {
    let result = this.tasks();
    const search = this.searchTerm().toLowerCase().trim();

    if (search) {
      result = result.filter(task =>
        task.title.toLowerCase().includes(search) ||
        task.description?.toLowerCase().includes(search)
      );
    }

    if (this.selectedFilter() !== 'All') {
      result = result.filter(
        task => task.status === this.selectedFilter()
      );
    }

    return result;
  });

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.taskService.getTasks().subscribe({
      next: response => {
        this.tasks.set(response.data ?? []);
        this.loading.set(false);
      },
      error: error => {
        this.errorMessage.set(
          error.error?.error?.message || 'Failed to load tasks.'
        );
        this.loading.set(false);
      }
    });
  }

  openAddForm(): void {
    this.resetForm();
    this.showForm.set(true);
  }

  editTask(task: Task): void {
    this.editingTaskId.set(task.id);
    this.title = task.title;
    this.description = task.description ?? '';
    this.priority = task.priority;
    this.dueDate = task.dueDate
      ? task.dueDate.substring(0, 10)
      : '';
    this.showForm.set(true);
  }

  saveTask(): void {
    if (!this.title.trim()) {
      this.errorMessage.set('Task title is required.');
      return;
    }

    const data: CreateTaskRequest = {
      title: this.title.trim(),
      description: this.description.trim(),
      priority: this.priority,
      ...(this.dueDate ? { dueDate: this.dueDate } : {})
    };

    this.loading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const taskId = this.editingTaskId();

    const request = taskId
      ? this.taskService.updateTask(taskId, data)
      : this.taskService.createTask(data);

    request.subscribe({
      next: response => {
        this.successMessage.set(
          response.message || (taskId ? 'Task updated!' : 'Task created!')
        );
        this.resetForm();
        this.loadTasks();
      },
      error: error => {
        this.loading.set(false);
        this.errorMessage.set(
          error.error?.error?.message || 'Unable to save task.'
        );
      }
    });
  }

  updateStatus(task: Task, status: Task['status']): void {
    this.taskService.updateTask(task.id, { status }).subscribe({
      next: () => {
        this.successMessage.set('Task status updated!');
        this.loadTasks();
      },
      error: error => {
        this.errorMessage.set(
          error.error?.error?.message || 'Unable to update task status.'
        );
      }
    });
  }

  deleteTask(task: Task): void {
    if (!confirm(`Are you sure you want to delete "${task.title}"?`)) {
      return;
    }

    this.taskService.deleteTask(task.id).subscribe({
      next: () => {
        this.successMessage.set('Task deleted successfully!');
        this.loadTasks();
      },
      error: error => {
        this.errorMessage.set(
          error.error?.error?.message || 'Unable to delete task.'
        );
      }
    });
  }

  resetForm(): void {
    this.title = '';
    this.description = '';
    this.priority = 'Medium';
    this.dueDate = '';
    this.editingTaskId.set(null);
    this.showForm.set(false);
    this.errorMessage.set('');
  }

  logout(): void {
    this.authService.logout();
  }
}
