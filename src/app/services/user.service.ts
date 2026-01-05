import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { User, UserRole } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private usersSubject = new BehaviorSubject<User[]>([]);
  public users$: Observable<User[]> = this.usersSubject.asObservable();

  constructor() {
    // Initialize with some sample data
    const initialUsers: User[] = [
      { id: '1', name: 'John Doe', email: 'john.doe@example.com', role: 'Admin' },
      { id: '2', name: 'Jane Smith', email: 'jane.smith@example.com', role: 'Editor' },
      { id: '3', name: 'Bob Johnson', email: 'bob.johnson@example.com', role: 'Viewer' }
    ];
    this.usersSubject.next(initialUsers);
  }

  addUser(user: Omit<User, 'id'>): void {
    const currentUsers = this.usersSubject.value;
    const newUser: User = {
      ...user,
      id: Date.now().toString()
    };
    this.usersSubject.next([...currentUsers, newUser]);
  }

  getUsers(): User[] {
    return this.usersSubject.value;
  }

  getRoleDistribution(): { role: UserRole; count: number }[] {
    const users = this.usersSubject.value;
    const distribution: { role: UserRole; count: number }[] = [
      { role: 'Admin', count: 0 },
      { role: 'Editor', count: 0 },
      { role: 'Viewer', count: 0 }
    ];

    users.forEach(user => {
      const roleIndex = distribution.findIndex(d => d.role === user.role);
      if (roleIndex !== -1) {
        distribution[roleIndex].count++;
      }
    });

    return distribution;
  }
}

