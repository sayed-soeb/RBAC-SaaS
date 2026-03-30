export interface AuditActor {
  _id: string;
  name: string;
  email: string;
}

export interface AuditLog {
  _id: string;
  actor: AuditActor | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  meta?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
  updatedAt?: string;
}