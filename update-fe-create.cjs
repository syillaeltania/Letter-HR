const fs = require('fs');
let vue = fs.readFileSync('src/views/letters/LetterCreateView.vue', 'utf8');

vue = vue.replace(
  /content: content\.value,\n(\s*)approverId:/,
  "content: content.value,\n      htmlContent: richText.value,\n$1approverId:"
);

fs.writeFileSync('src/views/letters/LetterCreateView.vue', vue);
