// 把打包好的单文件复制到项目根目录，双击即玩
import { copyFileSync, statSync } from 'node:fs';
copyFileSync('dist/index.html', '蔻丹-双击开始.html'); console.log('蔻丹-双击开始.html', (statSync('蔻丹-双击开始.html').size / 1e6).toFixed(1) + ' MB');
