const fs = require('fs');
let vue = fs.readFileSync('src/views/letters/LetterCreateView.vue', 'utf8');

vue = vue.replace(
  /content: content\.value,(\s*)\}\);/,
  "content: content.value,\n      htmlContent: richText.value,$1});"
);

fs.writeFileSync('src/views/letters/LetterCreateView.vue', vue);
