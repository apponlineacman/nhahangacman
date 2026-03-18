export interface Type {
    id: number;
    name: string;
    description: string;
    type1: string;
    createdAt?: Date | null;
    updatedAt?: Date | null;
    createdBy: string;
    updatedBy: string;
    deletedAt?: Date | null;
  }