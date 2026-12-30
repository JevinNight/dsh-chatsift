/** 聊摘本机配置：密钥独立于数据库保存，Obsidian 只在指定笔记库里创建或追加 Markdown。 */
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import {
  closeSync,
  openSync,
  fstatSync,
  readdirSync,
  accessSync,
  constants,
  lstatSync,
  unlinkSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, isAbsolute, join, resolve } from 'node:path';
import { UserError } from './errors.mjs';

// 备份聊天数据库不会同时带走解密密钥。首次保存云端连接时才创建，禁止覆盖或跟随符号链接。
function localKey(db, create) {
  const path = join(dirname(db.location()), '.sync-key');
  if (create) {
    try {
      writeFileSync(path, randomBytes(32), { flag: 'wx', mode: 0o600 });
    } catch (e) {
      if (e.code !== 'EEXIST') throw e;
    }
  }
  const stat = lstatSync(path);
  if (!stat.isFile() || stat.size !== 32 || (process.platform !== 'win32' && stat.mode & 0o077)) throw new Error();
  return readFileSync(path);
}

export function seal(db, kind, auth) {
  try {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', localKey(db, true), iv);
    cipher.setAAD(Buffer.from(kind));
    const body = Buffer.concat([cipher.update(JSON.stringify(auth), 'utf8'), cipher.final()]);
    return Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64');
  } catch {
    throw new UserError('无法保存连接凭据，请检查聊摘本地数据目录的权限。');
  }
}

export function unseal(db, { kind, secret }) {
  try {
    const bytes = Buffer.from(secret, 'base64');
    const cipher = createDecipheriv('aes-256-gcm', localKey(db, false), bytes.subarray(0, 12));
    cipher.setAAD(Buffer.from(kind));
    cipher.setAuthTag(bytes.subarray(12, 28));
    return JSON.parse(Buffer.concat([cipher.update(bytes.subarray(28)), cipher.final()]).toString());
  } catch {
    throw new UserError('本机无法读取已保存的凭据，请重新填写并保存。');
  }
}

// 仅从 Obsidian 桌面端登记表发现库，不扫描本机目录或读取笔记内容。
export function findVaults() {
  const parent =
    process.platform === 'darwin'
      ? join(homedir(), 'Library', 'Application Support')
      : process.platform === 'win32'
        ? process.env.APPDATA
        : process.env.XDG_CONFIG_HOME || join(homedir(), '.config');
  try {
    const { vaults } = JSON.parse(readFileSync(join(parent, 'obsidian', 'obsidian.json'), 'utf8'));
    const paths = new Set();
    for (const { path } of Object.values(vaults)) {
      try {
        paths.add(vaultRoot(path));
      } catch {
        /* 跳过已移动、无权限或不在本机的库。 */
      }
    }
    return [...paths];
  } catch {
    return [];
  }
}

function vaultRoot(value) {
  if (typeof value !== 'string' || !isAbsolute(value) || value.includes('\0') || /^[/\\]{2}/.test(value))
    throw new UserError('请选择本机笔记库或填写完整的绝对路径。');
  try {
    const root = realpathSync(value);
    if (!lstatSync(join(root, '.obsidian')).isDirectory()) throw new Error();
    return root;
  } catch {
    throw new UserError('找不到 Obsidian 笔记库，请选择含 .obsidian 文件夹的库根目录。');
  }
}

// 测试连接只检查最近的已有父目录；真正同步才创建目录，每段都拒绝链接，防止写出笔记库。
export function obsidianFolder({ vault, target }, create = false) {
  const root = vaultRoot(vault);
  if (create && root !== vault) throw new UserError('笔记库路径已变化，请重新配置。');
  const parts = typeof target === 'string' ? target.trim().split('/') : [];
  if (
    !parts.length ||
    target.length > 160 ||
    parts.some(p => !p || p.startsWith('.') || p.endsWith('.') || p.trim() !== p || /[\\:*?"<>|\x00-\x1f]/.test(p))
  )
    throw new UserError('请填写库内相对目录，例如「微信信息库/活动」。');
  let dir = root;
  try {
    for (const part of parts) {
      const next = join(dir, part);
      if (create) {
        try {
          mkdirSync(next, { mode: 0o700 });
        } catch (e) {
          if (e.code !== 'EEXIST') throw e;
        }
      }
      const stat = lstatSync(next, { throwIfNoEntry: false });
      if (!stat && !create) break;
      if (!stat?.isDirectory() || realpathSync(next) !== resolve(next)) throw new Error();
      dir = next;
    }
    accessSync(dir, constants.W_OK);
  } catch {
    throw new UserError('目录不可写、存在同名文件或符号链接，请更换库内目录。');
  }
  return { vault: root, target: parts.join('/'), label: `${basename(root)} / ${parts.join('/')}` };
}

// 只列当前层的普通 Markdown 文件。记录文件身份，防止预览后同名文件被替换或链接到库外。
export function noteFiles(config) {
  const { vault, target } = obsidianFolder(config);
  if (vault !== config.vault) throw new UserError('笔记库路径已变化，请重新配置。');
  const dir = join(vault, target);
  if (!lstatSync(dir, { throwIfNoEntry: false })) return [];
  const files = [];
  for (const name of readdirSync(dir)) {
    if (!/\.md$/i.test(name) || name.startsWith('.') || /[\\\x00-\x1f]/.test(name)) continue;
    const stat = lstatSync(join(dir, name), { throwIfNoEntry: false, bigint: true });
    if (stat?.isFile() && stat.nlink === 1n)
      files.push({ id: name, title: name.slice(0, -3), identity: `${stat.dev}:${stat.ino}` });
  }
  return files;
}

export function writeNote(config, file, text, beforeCommit) {
  const { vault, target } = obsidianFolder(config, true);
  const name = file.id || `${file.title}.md`;
  if (basename(name) !== name || !/\.md$/i.test(name)) throw new UserError('请重新选择笔记。');
  const path = join(vault, target, name);
  let fd;
  try {
    if (file.id) {
      const stat = lstatSync(path);
      if (!stat.isFile() || stat.nlink !== 1) throw new Error();
      fd = openSync(
        path,
        constants.O_WRONLY | constants.O_APPEND | (constants.O_NOFOLLOW ?? 0) | (constants.O_NONBLOCK ?? 0),
      );
      const actual = fstatSync(fd, { bigint: true });
      if (!actual.isFile() || actual.nlink !== 1n || file.identity !== `${actual.dev}:${actual.ino}`)
        throw new Error();
      beforeCommit();
      writeFileSync(fd, actual.size ? `\n\n${text}` : text);
    } else {
      // wx 独占创建，预览后出现同名文件时不能覆盖或悄悄转为追加。
      fd = openSync(path, 'wx', 0o600);
      try {
        beforeCommit();
      } catch (e) {
        // 预览在最后检查时失效，只清理由本次独占创建、仍为空且未被替换的文件。
        const opened = fstatSync(fd, { bigint: true });
        const current = lstatSync(path, { bigint: true, throwIfNoEntry: false });
        if (current?.dev === opened.dev && current.ino === opened.ino && current.size === 0n) unlinkSync(path);
        throw e;
      }
      writeFileSync(fd, text);
    }
    return name;
  } catch (e) {
    if (e instanceof UserError) throw e;
    throw new UserError('笔记已变化或无法写入，请刷新文件列表并检查权限。');
  } finally {
    if (fd !== undefined) closeSync(fd);
  }
}
