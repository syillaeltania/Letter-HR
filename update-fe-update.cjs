const fs = require('fs');
let vue = fs.readFileSync('src/views/letters/LetterUpdateView.vue', 'utf8');

// 1. Populate richText with htmlContent if it exists
vue = vue.replace(
  /richText\.value = template\?\.templateContent \?\? '';/,
  "richText.value = (letter.content?.htmlContent) || template?.templateContent || '';"
);

// 2. Send htmlContent on updateLetter
vue = vue.replace(
  /content: content\.value,\n(\s*)approverId:/,
  "content: content.value,\n      htmlContent: richText.value,\n$1approverId:"
);

fs.writeFileSync('src/views/letters/LetterUpdateView.vue', vue);
