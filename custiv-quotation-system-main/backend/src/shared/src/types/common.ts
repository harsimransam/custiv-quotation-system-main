export interface SelectOption {
    value: string;
    label: string;
  }
  
  export interface TableColumn {
    key: string;
    title: string;
    sortable?: boolean;
    width?: string;
  }
  
  export interface FilterOptions {
    search?: string;
    status?: string;
    currency?: string;
    dateFrom?: Date;
    dateTo?: Date;
  }