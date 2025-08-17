export interface SummaryCard {
  title: string;
  value: string | number;
  subtitle?: string;
  color: 'blue' | 'green' | 'red' | 'orange' | 'purple';
  icon?: string;
}

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterConfig {
  type: 'text' | 'select' | 'date' | 'number';
  label: string;
  key: string;
  options?: FilterOption[];
  placeholder?: string;
} 