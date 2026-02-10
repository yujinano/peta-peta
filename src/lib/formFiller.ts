import type { ProfileField } from "@/types";

type FormElement = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

function findElement(key: string, root: Document | Element = document): FormElement | null {
  const escaped = CSS.escape(key);
  const selector = `input[name="${escaped}"], textarea[name="${escaped}"], select[name="${escaped}"], input[id="${escaped}"], textarea[id="${escaped}"], select[id="${escaped}"]`;
  return root.querySelector<FormElement>(selector);
}

function getValueDescriptor(element: FormElement): PropertyDescriptor | undefined {
  if (element instanceof HTMLTextAreaElement) {
    return Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value");
  }
  if (element instanceof HTMLSelectElement) {
    return Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value");
  }
  return Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
}

function setNativeValue(element: FormElement, value: string): void {
  const descriptor = getValueDescriptor(element);

  if (descriptor?.set) {
    descriptor.set.call(element, value);
  } else {
    element.value = value;
  }

  element.dispatchEvent(new Event("input", { bubbles: true }));
  element.dispatchEvent(new Event("change", { bubbles: true }));
  element.dispatchEvent(new Event("blur", { bubbles: true }));
}

export interface FillFieldResult {
  key: string;
  success: boolean;
  error?: string;
}

export function fillField(
  field: ProfileField,
  root: Document | Element = document,
): FillFieldResult {
  const element = findElement(field.key, root);
  if (!element) {
    return { key: field.key, success: false, error: `要素が見つかりません: ${field.key}` };
  }

  try {
    setNativeValue(element, field.value);
    return { key: field.key, success: true };
  } catch {
    return { key: field.key, success: false, error: `入力に失敗しました: ${field.key}` };
  }
}

export interface FillAllResult {
  success: boolean;
  filledCount: number;
  totalCount: number;
  errors: string[];
}

export function fillAllFields(
  fields: ProfileField[],
  root: Document | Element = document,
): FillAllResult {
  const errors: string[] = [];
  let filledCount = 0;

  for (const field of fields) {
    const result = fillField(field, root);
    if (result.success) {
      filledCount++;
    } else if (result.error) {
      errors.push(result.error);
    }
  }

  return {
    success: errors.length === 0,
    filledCount,
    totalCount: fields.length,
    errors,
  };
}

const HIGHLIGHT_STYLE = "outline: 3px solid #4a90d9; outline-offset: 2px; transition: outline 0.15s ease;";
let highlightedElement: FormElement | null = null;
let originalOutlineStyle: string = "";

export function highlightField(key: string, root: Document | Element = document): boolean {
  clearHighlight();
  const element = findElement(key, root);
  if (!element) return false;
  highlightedElement = element;
  originalOutlineStyle = element.style.cssText;
  element.style.cssText += HIGHLIGHT_STYLE;
  element.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
  return true;
}

export function clearHighlight(): void {
  if (highlightedElement) {
    highlightedElement.style.cssText = originalOutlineStyle;
    highlightedElement = null;
    originalOutlineStyle = "";
  }
}

export function scanFormFields(root: Document | Element = document): string[] {
  const elements = root.querySelectorAll<FormElement>("input, textarea, select");
  const fields: string[] = [];
  const seen = new Set<string>();

  for (const el of elements) {
    const key = el.name || el.id;
    if (key && !seen.has(key)) {
      seen.add(key);
      fields.push(key);
    }
  }

  return fields;
}
