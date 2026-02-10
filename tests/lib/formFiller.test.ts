import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { fillField, fillAllFields, scanFormFields, highlightField, clearHighlight } from "@/lib/formFiller";
import type { ProfileField } from "@/types";

function createField(key: string, value: string): ProfileField {
  return { id: `field-${key}`, key, value };
}

describe("formFiller", () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
  });

  afterEach(() => {
    document.body.removeChild(container);
  });

  describe("fillField", () => {
    it("name属性で input に値を入力する", () => {
      container.innerHTML = '<input name="username" />';
      const result = fillField(createField("username", "テスト太郎"), container);
      expect(result.success).toBe(true);
      expect(result.key).toBe("username");
      const input = container.querySelector<HTMLInputElement>('input[name="username"]')!;
      expect(input.value).toBe("テスト太郎");
    });

    it("id属性で input に値を入力する", () => {
      container.innerHTML = '<input id="email" />';
      const result = fillField(createField("email", "test@example.com"), container);
      expect(result.success).toBe(true);
      const input = container.querySelector<HTMLInputElement>("#email")!;
      expect(input.value).toBe("test@example.com");
    });

    it("textarea に値を入力する", () => {
      container.innerHTML = '<textarea name="address"></textarea>';
      const result = fillField(createField("address", "東京都渋谷区"), container);
      expect(result.success).toBe(true);
      const textarea = container.querySelector<HTMLTextAreaElement>('textarea[name="address"]')!;
      expect(textarea.value).toBe("東京都渋谷区");
    });

    it("select に値を設定する", () => {
      container.innerHTML = `
        <select name="prefecture">
          <option value="">選択してください</option>
          <option value="tokyo">東京都</option>
          <option value="osaka">大阪府</option>
        </select>
      `;
      const result = fillField(createField("prefecture", "tokyo"), container);
      expect(result.success).toBe(true);
      const select = container.querySelector<HTMLSelectElement>('select[name="prefecture"]')!;
      expect(select.value).toBe("tokyo");
    });

    it("要素が見つからない場合はエラーを返す", () => {
      container.innerHTML = '<input name="other" />';
      const result = fillField(createField("nonexistent", "値"), container);
      expect(result.success).toBe(false);
      expect(result.error).toContain("要素が見つかりません");
    });

    it("name属性がid属性より優先される", () => {
      container.innerHTML = '<input name="field1" /><input id="field1" />';
      const result = fillField(createField("field1", "値"), container);
      expect(result.success).toBe(true);
      const byName = container.querySelector<HTMLInputElement>('input[name="field1"]')!;
      expect(byName.value).toBe("値");
    });

    it("input/change/blur イベントが発火される", () => {
      container.innerHTML = '<input name="test" />';
      const input = container.querySelector<HTMLInputElement>('input[name="test"]')!;
      const inputHandler = vi.fn();
      const changeHandler = vi.fn();
      const blurHandler = vi.fn();
      input.addEventListener("input", inputHandler);
      input.addEventListener("change", changeHandler);
      input.addEventListener("blur", blurHandler);

      fillField(createField("test", "値"), container);

      expect(inputHandler).toHaveBeenCalledTimes(1);
      expect(changeHandler).toHaveBeenCalledTimes(1);
      expect(blurHandler).toHaveBeenCalledTimes(1);
    });

    it("特殊文字を含むkeyでも動作する", () => {
      container.innerHTML = '<input name="user.name" />';
      const result = fillField(createField("user.name", "テスト"), container);
      expect(result.success).toBe(true);
      const input = container.querySelector<HTMLInputElement>('input[name="user.name"]')!;
      expect(input.value).toBe("テスト");
    });
  });

  describe("fillAllFields", () => {
    it("複数フィールドを一括入力する", () => {
      container.innerHTML = `
        <input name="name" />
        <input name="email" />
        <textarea name="address"></textarea>
      `;
      const fields = [
        createField("name", "テスト太郎"),
        createField("email", "test@example.com"),
        createField("address", "東京都"),
      ];
      const result = fillAllFields(fields, container);
      expect(result.success).toBe(true);
      expect(result.filledCount).toBe(3);
      expect(result.totalCount).toBe(3);
      expect(result.errors).toHaveLength(0);
    });

    it("一部の要素が見つからない場合は部分的に成功する", () => {
      container.innerHTML = '<input name="name" />';
      const fields = [
        createField("name", "テスト太郎"),
        createField("missing", "値"),
      ];
      const result = fillAllFields(fields, container);
      expect(result.success).toBe(false);
      expect(result.filledCount).toBe(1);
      expect(result.totalCount).toBe(2);
      expect(result.errors).toHaveLength(1);
    });

    it("空のフィールド配列では成功を返す", () => {
      const result = fillAllFields([], container);
      expect(result.success).toBe(true);
      expect(result.filledCount).toBe(0);
      expect(result.totalCount).toBe(0);
    });
  });

  describe("scanFormFields", () => {
    it("フォーム要素のname/idを返す", () => {
      container.innerHTML = `
        <input name="name" />
        <input id="email" />
        <textarea name="address"></textarea>
        <select name="prefecture"><option>選択</option></select>
      `;
      const fields = scanFormFields(container);
      expect(fields).toContain("name");
      expect(fields).toContain("email");
      expect(fields).toContain("address");
      expect(fields).toContain("prefecture");
    });

    it("name/idのない要素は無視する", () => {
      container.innerHTML = `
        <input name="name" />
        <input />
        <input id="" />
      `;
      const fields = scanFormFields(container);
      expect(fields).toEqual(["name"]);
    });

    it("重複するkeyは1つにまとめる", () => {
      container.innerHTML = `
        <input name="field1" />
        <input id="field1" />
      `;
      const fields = scanFormFields(container);
      expect(fields).toEqual(["field1"]);
    });

    it("フォーム要素がない場合は空配列を返す", () => {
      container.innerHTML = "<div>テキスト</div>";
      const fields = scanFormFields(container);
      expect(fields).toEqual([]);
    });
  });

  describe("highlightField", () => {
    afterEach(() => {
      clearHighlight();
    });

    it("対応する要素にアウトラインを付与する", () => {
      container.innerHTML = '<input name="username" />';
      const result = highlightField("username", container);
      expect(result).toBe(true);
      const input = container.querySelector<HTMLInputElement>('input[name="username"]')!;
      expect(input.style.outline).toContain("3px solid");
    });

    it("要素が見つからない場合は false を返す", () => {
      container.innerHTML = '<input name="other" />';
      const result = highlightField("nonexistent", container);
      expect(result).toBe(false);
    });

    it("clearHighlight でアウトラインが元に戻る", () => {
      container.innerHTML = '<input name="username" />';
      const input = container.querySelector<HTMLInputElement>('input[name="username"]')!;
      const originalStyle = input.style.cssText;
      highlightField("username", container);
      clearHighlight();
      expect(input.style.cssText).toBe(originalStyle);
    });

    it("連続で highlightField すると前のハイライトが解除される", () => {
      container.innerHTML = '<input name="first" /><input name="second" />';
      highlightField("first", container);
      highlightField("second", container);
      const first = container.querySelector<HTMLInputElement>('input[name="first"]')!;
      const second = container.querySelector<HTMLInputElement>('input[name="second"]')!;
      expect(first.style.outline).toBe("");
      expect(second.style.outline).toContain("3px solid");
    });
  });
});
