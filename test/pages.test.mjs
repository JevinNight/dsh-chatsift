/** 使用模拟 DNS 和只读内存响应，验证预览、网络边界与文本提取；不访问真实网站。 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { EventEmitter } from 'node:events';
import { brotliCompressSync, deflateSync, gzipSync } from 'node:zlib';
import { discover, readPage } from '../lib/pages.mjs';

const signal = new AbortController().signal;
const url = 'https://www.bilibili.com/video/BV1234567890/';
const resolve = async () => [{ address: '1.1.1.1' }];
function response(body, statusCode = 200, type = 'text/html', encoding) {
  return (_url, options, accept) => {
    const req = new EventEmitter();
    req.end = () => {
      const stream = Readable.from([Buffer.from(body)]);
      accept(
        Object.assign(stream, {
          statusCode,
          headers: { 'content-type': type, 'content-encoding': encoding, location: 'https://elsewhere.example/' },
        }),
      );
    };
    return req;
  };
}

test('只识别允许的地址，分享参数不影响去重，同条消息只计一次', () => {
  const { links, unsupported } = discover([
    { id: 1, done: 1, linkText: `【分享】${url}?vd_source=a ${url}。` },
    {
      id: 2,
      linkText: `${url} http://example.org https://foo:pass@example.org https://127.0.0.1/ https://[::1] https://example.org:8080/`,
    },
  ]);
  assert.equal(unsupported, true);
  assert.deepEqual(
    links.map(l => [l.url, l.messages, l.processed]),
    [[url, [1, 2], [1]]],
  );
});

test('拒绝本地、私网和混合解析结果；取消时即使 DNS 未返回也能停止', async () => {
  let sent = false;
  for (const address of [
    '127.0.0.1',
    '192.168.1.10',
    '169.254.169.254',
    '10.0.0.1',
    '172.16.0.1',
    '::1',
    '100.64.10.2',
    '224.0.0.1',
  ]) {
    await assert.rejects(
      readPage(
        url,
        signal,
        async () => [...(await resolve()), { address }],
        () => {
          sent = true;
        },
      ),
      /公开网页/,
    );
  }
  const controller = new AbortController();
  const reading = readPage(
    url,
    controller.signal,
    () => new Promise(() => {}),
    () => {
      sent = true;
    },
  );
  controller.abort();
  await assert.rejects(reading);
  assert.equal(sent, false);
});

test('使用已检查的 IP，提取 B 站标题和简介，忽略推荐、脚本及子资源', async () => {
  const html = `<html><head><title>配音集锦</title><meta content="甲女皇：演员乙 &amp; 丙" name="description"></head>
    <body><script>alert(1)</script><div id="v_desc"><span>本期角色介绍</span></div>其他视频<img src="https://example.org/"></body></html>`;
  let opts;
  const text = await readPage(url, signal, resolve, (url, options, accept) => {
    opts = options;
    return response(html)(url, options, accept);
  });
  assert.equal(text, '配音集锦\n甲女皇：演员乙 & 丙\n本期角色介绍');
  opts.lookup('www.bilibili.com', {}, (err, ip) => {
    assert.equal(err, null);
    assert.equal(ip, '1.1.1.1');
  });
  assert.equal(opts.agent, false);
  assert.doesNotMatch(JSON.stringify(opts.headers), /cookie|authorization|referer/i);
  const article = await readPage('https://example.org/', signal, resolve, response(html));
  assert.match(article, /其他视频/);
  assert.doesNotMatch(article, /alert|img|https/);
});

test('即使请求未压缩正文，返回压缩的 B 站网页也能提取中文标题和简介', async () => {
  const html = '<title>角色配音</title><meta name="description" content="甲女皇：演员乙"><script>无关</script>';
  for (const [format, compress] of [
    ['gzip', gzipSync],
    ['br', brotliCompressSync],
    ['deflate', deflateSync],
  ]) {
    const send = response(compress(html), 200, 'text/html; charset=utf-8', format);
    assert.equal(await readPage(url, signal, resolve, send), '角色配音\n甲女皇：演员乙');
  }
});

test('异常压缩和解压后超限不会被误报为页面没有文字', async () => {
  const oversized = gzipSync('a'.repeat(2 * 1024 * 1024 + 1));
  for (const [body, format, reason] of [
    [oversized, 'gzip', /解压后超过/],
    ['abc', 'gzip', /未能解压/],
    ['abc', 'unknown', /不支持的压缩格式/],
  ]) {
    await assert.rejects(readPage(url, signal, resolve, response(body, 200, 'text/html', format)), reason);
  }
});

test('拒绝登录限制、跳转、非文本、超大响应和空页', async () => {
  for (const [send, reason] of [
    [response('', 403), /登录/],
    [response('', 302), /跳转/],
    [response('abc', 200, 'video/mp4'), /视频介绍页/],
    [response('x'.repeat(2 * 1024 * 1024 + 1)), /超过/],
    [response(''), /空内容/],
    [response('<script>example</script>'), /标题或简介/],
  ]) {
    await assert.rejects(readPage(url, signal, resolve, send), reason);
  }
});
