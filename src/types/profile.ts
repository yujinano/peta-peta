export interface ProfileField {
  id: string;
  key: string;
  value: string;
}

export interface Profile {
  id: string;
  name: string;
  fields: ProfileField[];
  createdAt: number;
  updatedAt: number;
}
