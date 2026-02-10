export default defineContentScript({
  matches: ["<all_urls>"],
  main() {
    console.log("peta-peta content script loaded");
  },
});
