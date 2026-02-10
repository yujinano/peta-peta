import { fillField, fillAllFields, scanFormFields, highlightField, clearHighlight } from "@/lib/formFiller";
import type { Message, FillResult, ScanResult } from "@/types";

export default defineContentScript({
  matches: ["<all_urls>"],
  main() {
    chrome.runtime.onMessage.addListener(
      (message: Message, _sender, sendResponse) => {
        switch (message.action) {
          case "FILL_ALL": {
            const result = fillAllFields(message.fields);
            const response: FillResult = {
              success: result.success,
              filledCount: result.filledCount,
              totalCount: result.totalCount,
              errors: result.errors,
            };
            sendResponse(response);
            break;
          }
          case "FILL_FIELD": {
            const result = fillField(message.field);
            const response: FillResult = {
              success: result.success,
              filledCount: result.success ? 1 : 0,
              totalCount: 1,
              errors: result.error ? [result.error] : [],
            };
            sendResponse(response);
            break;
          }
          case "SCAN_FIELDS": {
            const foundFields = scanFormFields();
            const response: ScanResult = { foundFields };
            sendResponse(response);
            break;
          }
          case "HIGHLIGHT_FIELD": {
            highlightField(message.key);
            sendResponse({ success: true });
            break;
          }
          case "CLEAR_HIGHLIGHT": {
            clearHighlight();
            sendResponse({ success: true });
            break;
          }
        }
        return true;
      },
    );
  },
});
