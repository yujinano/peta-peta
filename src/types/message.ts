import type { ProfileField } from "./profile";

export interface FillAllMessage {
  action: "FILL_ALL";
  fields: ProfileField[];
}

export interface FillFieldMessage {
  action: "FILL_FIELD";
  field: ProfileField;
}

export interface ScanFieldsMessage {
  action: "SCAN_FIELDS";
}

export interface HighlightFieldMessage {
  action: "HIGHLIGHT_FIELD";
  key: string;
}

export interface ClearHighlightMessage {
  action: "CLEAR_HIGHLIGHT";
}

export type Message =
  | FillAllMessage
  | FillFieldMessage
  | ScanFieldsMessage
  | HighlightFieldMessage
  | ClearHighlightMessage;

export interface FillResult {
  success: boolean;
  filledCount: number;
  totalCount: number;
  errors: string[];
}

export interface ScanResult {
  foundFields: string[];
}
