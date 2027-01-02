/**
 * constraints.mjs — 读取仓库根目录的 constraints.json（零依赖）。
 * 所有校验脚本的门槛数值都从这里取，避免阈值散落在多个脚本里各自漂移。
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const CONSTRAINTS = JSON.parse(readFileSync(path.join(ROOT, 'constraints.json'), 'utf8'));

export default CONSTRAINTS;
