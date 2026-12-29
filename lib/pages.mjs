/** 从聊天原文发现外链。预览仅解析字符串；只有本次获准的地址才会进入联网读取流程。 */
import { lookup } from 'node:dns/promises';
import { request } from 'node:https';
import { isIPv4, BlockList } from 'node:net';
import { promisify } from 'node:util';
import { brotliDecompress, gunzip, inflate } from 'node:zlib';
import { UserError } from './errors.mjs';

const videoPath = /^\/video\/(BV[a-zA-Z0-9]{10})\/?$/;
const videoHosts = new Set(['www.bilibili.com', 'm.bilibili.com', 'bilibili.com']);
const maxBytes = 2 * 1024 * 1024;
// 部分站点即使收到 identity 也会返回压缩页面。原生 HTTPS 不会自动解压正文。
const decoders = new Map([
  ['gzip', promisify(gunzip)],
  ['br', promisify(brotliDecompress)],
  ['deflate', promisify(inflate)],
]);
export const maxSelected = 5;

// 不从原文请求带账号、特殊端口、局域网名称或 IP 的地址。视频分享参数不属于视频标识。
function destination(raw) {
  if (raw.length > 2048 || /[\\\u0000-\u0020]/.test(raw)) return null;
  let url;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (
    url.protocol !== 'https:' ||
    url.port ||
    url.username ||
    url.password ||
    isIPv4(url.hostname) ||
    !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(url.hostname) ||
    /\.(local|localhost|internal|home|lan|onion)$/.test(url.hostname)
  )
    return null;
  const video = videoHosts.has(url.hostname) && videoPath.exec(url.pathname);
  if (video) return `https://www.bilibili.com/video/${video[1]}/`;
  url.hash = '';
  return url.href.length <= 2048 ? url.href : null;
}

// 只展示有上限的候选地址；同一链接被多人转发时保留每个消息编号，用于补提取和来源绑定。
export function discover(rows) {
  const known = new Map();
  let truncated = false,
    unsupported = false;
  for (const row of rows) {
    for (const [raw] of row.linkText.matchAll(/https?:\/\/[^\s<>"'`，。！？、；【】《》“”‘’（）]+/gi)) {
      if (raw.length > 2048) {
        unsupported = true;
        continue;
      }
      const url = destination(raw.replace(/[.,!;:?)\]}]+$/, ''));
      if (!url) {
        unsupported = true;
        continue;
      }
      if (!known.has(url)) {
        if (known.size >= 40) {
          truncated = true;
          continue;
        }
        const label = row.linkText
          .replace(/https?:\/\/\S+/gi, '')
          .trim()
          .slice(0, 72);
        known.set(url, { id: known.size + 1, url, label, stamp: row.stamp, messages: [], processed: [] });
      }
      const entry = known.get(url);
      if (entry.messages.at(-1) === row.id) continue;
      entry.messages.push(row.id);
      if (row.done) entry.processed.push(row.id);
    }
    delete row.linkText;
  }
  return { links: [...known.values()], truncated, unsupported };
}

// 仅连接本次查到并检查过的公网 IPv4；不让请求库再次解析域名或跟随跳转。
const blocked = new BlockList();
for (const [address, prefix] of [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.0.0.0', 24],
  ['192.0.2.0', 24],
  ['192.88.99.0', 24],
  ['192.168.0.0', 16],
  ['198.18.0.0', 15],
  ['198.51.100.0', 24],
  ['203.0.113.0', 24],
  ['224.0.0.0', 3],
])
  blocked.addSubnet(address, prefix);

// 仅将短文本发给模型。网页标记从不插入面板，也不执行网页脚本、下载资源或打开二级链接。
function plain(value) {
  const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
  return value
    .replace(/<[^<>]*>/g, ' ')
    .replace(/&(amp|lt|gt|quot|apos|nbsp|#\d{1,7}|#x[\da-f]{1,6});/gi, (_, name) => {
      if (name[0] !== '#') return entities[name.toLowerCase()];
      const code = Number(name.slice(1).replace(/^x/i, '0x'));
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : ' ';
    })
    .replace(/\s+/g, ' ')
    .trim();
}

// 顺序跳过整段非正文。即使网页反复出现未闭合标签，也只扫描一次剩余内容。
function withoutScripts(html) {
  const start = /<!--|<(script|style|svg|template|noscript)\b/gi;
  let match,
    cursor = 0;
  const parts = [];
  while ((match = start.exec(html))) {
    parts.push(html.slice(cursor, match.index));
    const end = match[1] ? new RegExp(`</${match[1]}\\s*>`, 'gi') : /-->/g;
    end.lastIndex = start.lastIndex;
    if (!end.exec(html)) return parts.join(' ');
    cursor = start.lastIndex = end.lastIndex;
  }
  parts.push(html.slice(cursor));
  return parts.join(' ');
}

function excerpt(html, video) {
  const clean = withoutScripts(html);
  const title = plain(clean.match(/<title\b[^<>]*>([^<]*)/i)?.[1] ?? '');
  if (video && /安全验证|出错啦|访问异常|页面不存在|视频不见了|风控/.test(title))
    throw new UserError('视频页面不可用或需要验证');
  const parts = new Set([title]);
  for (const [tag] of clean.matchAll(/<meta\b[^<>]{1,8192}>/gi)) {
    if (
      /\b(?:name|property)\s*=\s*['"](?:description|og:description|og:title|twitter:description)['"]/i.test(tag)
    ) {
      parts.add(plain(tag.match(/\bcontent\s*=\s*(["'])([\s\S]*?)\1/i)?.[2] ?? ''));
    }
  }
  if (video) {
    const description = clean.match(/\bid=["']v_desc["'][^<>]{0,1024}>([\s\S]{1,8192}?)<\/div>/i);
    if (description) parts.add(plain(description[1]));
  } else {
    parts.add(plain(clean.split(/<body\b[^<>]*>/i).at(-1)));
  }
  return [...parts].filter(Boolean).join('\n').slice(0, 2000);
}

// 压缩包体和解压结果分别限长，避免一个很小的响应在解压后大量占用宿主内存。
async function decodeBody(bytes, encoding) {
  const format = encoding?.trim().toLowerCase();
  if (!format || format === 'identity') return bytes;
  const decode = decoders.get(format);
  if (!decode) throw new UserError('网站使用了暂不支持的压缩格式，无法读取网页');
  try {
    return await decode(bytes, { maxOutputLength: maxBytes });
  } catch (error) {
    if (error.code === 'ERR_BUFFER_TOO_LARGE') throw new UserError('网页解压后超过 2 MB，已跳过');
    throw new UserError('未能解压网站返回的内容，请稍后重试');
  }
}

async function readResponse(response, video) {
  const status = response.statusCode;
  if (status >= 300 && status < 400) throw new UserError('链接需要跳转，请改用目标网页的完整地址');
  if (status !== 200)
    throw new UserError([401, 403, 412, 429].includes(status) ? '网站限制访问或需要登录验证' : '网页暂时不可用');
  const type = response.headers['content-type']?.split(';')[0].trim().toLowerCase();
  if (!['text/html', 'text/plain'].includes(type) || (video && type !== 'text/html')) {
    throw new UserError(video ? 'B 站未返回视频介绍页，无法读取标题和简介' : '该链接返回的不是网页或纯文本');
  }
  const parts = [];
  let size = 0;
  for await (const part of response) {
    size += part.length;
    if (size > maxBytes) throw new UserError('页面超过 2 MB，已跳过');
    parts.push(part);
  }
  if (!size) throw new UserError('网站返回了空内容，请稍后重试');
  const raw = (await decodeBody(Buffer.concat(parts, size), response.headers['content-encoding'])).toString(
    'utf8',
  );
  if (!raw.trim()) throw new UserError('网站返回了空内容，请稍后重试');
  const text = type === 'text/html' ? excerpt(raw, video) : raw.trim().slice(0, 2000);
  if (!text)
    throw new UserError(video ? '未从视频页读到标题或简介，插件无法直接分析视频内容' : '网页没有可读取的文字');
  return text;
}

// 在 DNS 等待、建立连接、下载期间均支持停止。注入的网络实现只用于离线测试。
export async function readPage(url, signal, resolve = lookup, send = request) {
  if (destination(url) !== url) throw new UserError('不支持该链接地址');
  const { hostname, pathname } = new URL(url);
  const active = AbortSignal.any([signal, AbortSignal.timeout(8000)]);
  active.throwIfAborted();
  const { promise, reject } = Promise.withResolvers();
  const cancel = () => reject(new UserError('读取超时，请稍后重试'));
  active.addEventListener('abort', cancel, { once: true });
  try {
    const addresses = await Promise.race([resolve(hostname, { family: 4, all: true }), promise]);
    if (!addresses.length || addresses.some(({ address }) => !isIPv4(address) || blocked.check(address)))
      throw new UserError('只允许访问公开网页');
    active.throwIfAborted();
    const response = await new Promise((accept, fail) => {
      const req = send(
        url,
        {
          signal: active,
          agent: false,
          family: 4,
          autoSelectFamily: false,
          lookup: (_host, _options, done) => done(null, addresses[0].address, 4),
          headers: {
            Accept: 'text/html, text/plain',
            'Accept-Encoding': 'identity',
            'User-Agent': 'WechatCollect/0.5',
          },
        },
        accept,
      );
      req.on('error', fail);
      req.end();
    });
    try {
      return await readResponse(response, videoHosts.has(hostname) && videoPath.test(pathname));
    } finally {
      response.destroy();
    }
  } catch (error) {
    if (active.aborted) throw new UserError('读取超时，请稍后重试');
    if (error instanceof UserError) throw error;
    throw new UserError('无法连接网站，请检查网络后重试');
  } finally {
    active.removeEventListener('abort', cancel);
  }
}
