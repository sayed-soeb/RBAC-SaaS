export interface DashboardCard {
  label: string;
  value: number;
  trend: string;
  icon: string;
}

export interface DashboardStats {
  cards: DashboardCard[];
}