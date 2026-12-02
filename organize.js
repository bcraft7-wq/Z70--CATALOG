// يرتّب الملفات تلقائياً لو رُفعت كلها متناثرة في جذر المستودع (مشكلة الرفع من الجوال)
import fs from 'node:fs';
import path from 'node:path';

const map = {
  'index.html': 'client', 'app.js': 'client', 'main.js': 'client',
  'z70-logo.png': 'client/public/assets',
  'index.js': 'src', 'bot.js': 'src', 'server.js': 'src',
  'register.js': 'src', 'sources.js': 'src'
};

if (fs.existsSync('vite-config.js') && !fs.existsSync('vite.config.js')) {
  fs.renameSync('vite-config.js', 'vite.config.js');
  console.log('تمت إعادة تسمية vite-config.js -> vite.config.js');
}

for (const [file, dir] of Object.entries(map)) {
  const dest = path.join(dir, file);
  if (fs.existsSync(file) && !fs.existsSync(dest)) {
    fs.mkdirSync(dir, { recursive: true });
    fs.renameSync(file, dest);
    console.log(`نُقل ${file} -> ${dest}`);
  }
}

// الشعار لازم يكون داخل client/public/assets ليُنسخ عند البناء
const logoOld = 'client/assets/z70-logo.png', logoNew = 'client/public/assets/z70-logo.png';
if (fs.existsSync(logoOld) && !fs.existsSync(logoNew)) {
  fs.mkdirSync(path.dirname(logoNew), { recursive: true });
  fs.renameSync(logoOld, logoNew);
  console.log(`نُقل ${logoOld} -> ${logoNew}`);
}

if (!fs.existsSync('client/index.html')) {
  console.error('client/index.html غير موجود. تأكد أن index.html مرفوع في المستودع.');
  process.exit(1);
}
