import { Injectable } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class LoadingService {
  private readonly pendingRequestsSubject = new BehaviorSubject<number>(0);
  readonly loading$ = this.pendingRequestsSubject.pipe(map(count => count > 0));

  show(): void {
    this.pendingRequestsSubject.next(this.pendingRequestsSubject.value + 1);
  }

  hide(): void {
    const nextCount = Math.max(this.pendingRequestsSubject.value - 1, 0);
    this.pendingRequestsSubject.next(nextCount);
  }
}