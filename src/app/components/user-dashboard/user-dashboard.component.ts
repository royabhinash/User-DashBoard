import { Component, OnInit, OnDestroy, ViewChild, AfterViewInit, ComponentRef, ViewContainerRef, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../services/user.service';
import { User, UserRole } from '../../models/user.model';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-dashboard.component.html',
  styleUrls: ['./user-dashboard.component.css']
})
export class UserDashboardComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('chartCanvas') chartCanvas: any;
  @ViewChild('modalContainer', { read: ViewContainerRef, static: false }) modalContainer?: ViewContainerRef;
  
  users: User[] = [];
  filteredUsers: User[] = [];
  showModal = false;
  isLoading = false;
  chart: any = null;
  userFormComponentRef: ComponentRef<any> | null = null;
  
  // Pagination
  currentPage = 1;
  itemsPerPage = 10;
  totalPages = 1;
  pageSizeOptions = [5, 10, 25, 50, 100];
  
  // Filtering
  searchTerm = '';
  selectedRole: UserRole | 'All' = 'All';
  
  private destroy$ = new Subject<void>();
  private chartLoaded = false;

  constructor(
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  ngAfterViewInit(): void {
    // Lazy load Chart.js
    this.loadChartLibrary();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.chart) {
      this.chart.destroy();
    }
  }

  private loadUsers(): void {
    this.isLoading = true;
    this.userService.users$
      .pipe(takeUntil(this.destroy$))
      .subscribe(async users => {
        this.users = users;
        this.applyFilters();
        await this.updateChart();
        this.isLoading = false;
      });
  }

  private async loadChartLibrary(): Promise<void> {
    if (this.chartLoaded) return;
    
    try {
      // Dynamically import Chart.js
      const chartModule = await import('chart.js');
      const { Chart, registerables } = chartModule;
      Chart.register(...registerables);
      this.chartLoaded = true;
      setTimeout(() => this.initializeChart(), 100);
    } catch (error) {
      console.error('Error loading Chart.js:', error);
    }
  }

  private async initializeChart(): Promise<void> {
    if (!this.chartCanvas?.nativeElement || !this.chartLoaded) return;

    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    try {
      const chartModule = await import('chart.js');
      const { Chart } = chartModule;

      const distribution = this.userService.getRoleDistribution();
      const chartData = {
        labels: distribution.map(d => d.role),
        datasets: [{
          data: distribution.map(d => d.count),
          backgroundColor: [
            '#1c4980',
            '#383838',
            '#5a9bd4'
          ],
          borderColor: '#ffffff',
          borderWidth: 2
        }]
      };

      const config = {
        type: 'pie' as const,
        data: chartData,
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom' as const,
              labels: {
                padding: 20,
                font: {
                  size: 14
                }
              }
            },
            tooltip: {
              enabled: true
            }
          }
        }
      };

      if (this.chart) {
        this.chart.destroy();
      }

      this.chart = new Chart(ctx, config);
    } catch (error) {
      console.error('Error initializing chart:', error);
    }
  }

  private async updateChart(): Promise<void> {
    if (!this.chart || !this.chartLoaded) {
      setTimeout(() => this.initializeChart(), 100);
      return;
    }

    const distribution = this.userService.getRoleDistribution();
    this.chart.data.labels = distribution.map(d => d.role);
    this.chart.data.datasets[0].data = distribution.map(d => d.count);
    this.chart.update();
  }

  async openAddUserModal(): Promise<void> {
    // Close any existing modal first
    if (this.userFormComponentRef) {
      this.closeModal();
      await new Promise(resolve => setTimeout(resolve, 50));
    }
    
    this.showModal = true;
    this.cdr.detectChanges(); // Force change detection to render the modal
    
    // Wait for Angular to update the view and render the modal
    await new Promise(resolve => setTimeout(resolve, 50));
    
    // Check if modalContainer is available, retry if needed
    let retries = 0;
    const maxRetries = 10;
    while (!this.modalContainer && retries < maxRetries) {
      await new Promise(resolve => setTimeout(resolve, 50));
      this.cdr.detectChanges();
      retries++;
    }
    
    // Lazy load UserFormComponent
    if (this.modalContainer) {
      try {
        // Destroy existing component if any
        if (this.userFormComponentRef) {
          this.userFormComponentRef.destroy();
          this.userFormComponentRef = null;
        }
        
        const { UserFormComponent } = await import('../user-form/user-form.component');
        this.userFormComponentRef = this.modalContainer.createComponent(UserFormComponent);
        
        // Subscribe to events
        this.userFormComponentRef.instance.userAdded.subscribe((user: Omit<User, 'id'>) => {
          this.onUserAdded(user);
        });
        
        this.userFormComponentRef.instance.cancel.subscribe(() => {
          this.closeModal();
        });
        
        this.cdr.detectChanges(); // Update view after component creation
      } catch (error) {
        console.error('Error loading UserFormComponent:', error);
        this.showModal = false;
        this.cdr.detectChanges();
      }
    } else {
      console.error('Modal container not found after retries');
      this.showModal = false;
      this.cdr.detectChanges();
    }
  }

  closeModal(): void {
    this.showModal = false;
    if (this.userFormComponentRef) {
      this.userFormComponentRef.destroy();
      this.userFormComponentRef = null;
    }
  }

  onUserAdded(user: Omit<User, 'id'>): void {
    this.userService.addUser(user);
    this.closeModal();
  }

  applyFilters(): void {
    let filtered = [...this.users];

    // Apply search filter
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(user =>
        user.name.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term)
      );
    }

    // Apply role filter
    if (this.selectedRole !== 'All') {
      filtered = filtered.filter(user => user.role === this.selectedRole);
    }

    this.filteredUsers = filtered;
    this.currentPage = 1;
    this.calculateTotalPages();
  }

  private calculateTotalPages(): void {
    this.totalPages = Math.ceil(this.filteredUsers.length / this.itemsPerPage);
    if (this.totalPages === 0) this.totalPages = 1;
    // Reset to page 1 if current page is beyond total pages
    if (this.currentPage > this.totalPages) {
      this.currentPage = 1;
    }
  }

  onPageSizeChange(): void {
    this.currentPage = 1;
    this.calculateTotalPages();
  }

  get paginatedUsers(): User[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return this.filteredUsers.slice(start, end);
  }

  get startIndex(): number {
    return this.filteredUsers.length === 0 ? 0 : (this.currentPage - 1) * this.itemsPerPage + 1;
  }

  get endIndex(): number {
    const end = this.currentPage * this.itemsPerPage;
    return end > this.filteredUsers.length ? this.filteredUsers.length : end;
  }

  get totalUsers(): number {
    return this.filteredUsers.length;
  }

  firstPage(): void {
    if (this.currentPage > 1) {
      this.currentPage = 1;
    }
  }

  lastPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage = this.totalPages;
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  handlePageClick(page: number | string): void {
    if (typeof page === 'number') {
      this.goToPage(page);
    }
  }

  get pageNumbers(): (number | string)[] {
    const pages: (number | string)[] = [];
    const maxVisiblePages = 7;
    
    if (this.totalPages <= maxVisiblePages) {
      // Show all pages if total pages is less than max
      for (let i = 1; i <= this.totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Show smart pagination with ellipsis
      if (this.currentPage <= 4) {
        // Show first pages + ellipsis + last page
        for (let i = 1; i <= 5; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(this.totalPages);
      } else if (this.currentPage >= this.totalPages - 3) {
        // Show first page + ellipsis + last pages
        pages.push(1);
        pages.push('...');
        for (let i = this.totalPages - 4; i <= this.totalPages; i++) {
          pages.push(i);
        }
      } else {
        // Show first page + ellipsis + current range + ellipsis + last page
        pages.push(1);
        pages.push('...');
        for (let i = this.currentPage - 1; i <= this.currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(this.totalPages);
      }
    }
    
    return pages;
  }
}

