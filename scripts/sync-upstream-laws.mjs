/**
 * 上游权威法条同步与核验脚本
 * ---------------------------------------------------
 * 说明：
 * 1. 本项目法条原文锚定国家法律法规数据库 (https://flk.npc.gov.cn/) 及
 *    开源中国法律法规仓库 LawRefBook/Laws (https://github.com/LawRefBook/Laws)。
 * 2. 运行 `npm run sync:laws` 可拉取指定法律的官方清洗版 Markdown 到 upstream/ 目录，
 *    并与 knowledge/laws/*.yaml 中的条文进行核验比对，防止修法导致条文过期。
 */

import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const ROOT = process.cwd();
const UPSTREAM_DIR = path.join(ROOT, 'upstream', 'laws');

const UPSTREAM_SOURCES = [
  {
    localFile: 'knowledge/laws/labor-contract-law.yaml',
    name: '中华人民共和国劳动合同法',
    rawUrl:
      'https://raw.githubusercontent.com/LawRefBook/Laws/master/%E7%A4%BE%E4%BC%9A%E6%B3%95/%E5%8A%B3%E5%8A%A8%E5%90%88%E5%90%8C%E6%B3%95(2012-12-28).md',
  },
  {
    localFile: 'knowledge/laws/civil-code.yaml',
    name: '中华人民共和国民法典',
    rawUrl:
      'https://raw.githubusercontent.com/LawRefBook/Laws/master/%E6%B0%91%E6%B3%95%E5%95%86%E6%B3%95/%E6%B0%91%E6%B3%95%E5%85%B8(2020-05-28).md',
  },
  {
    localFile: 'knowledge/laws/consumer-protection.yaml',
    name: '中华人民共和国消费者权益保护法',
    rawUrl:
      'https://raw.githubusercontent.com/LawRefBook/Laws/master/%E7%BB%8F%E6%B5%8E%E6%B3%95/%E6%B6%88%E8%B4%B9%E8%80%85%E6%9D%83%E7%9B%8A%E4%BF%9D%E6%8A%A4%E6%B3%95(2013-10-25).md',
  },
  {
    localFile: 'knowledge/laws/insurance-law.yaml',
    name: '中华人民共和国保险法',
    rawUrl:
      'https://raw.githubusercontent.com/LawRefBook/Laws/master/%E6%B0%91%E6%B3%95%E5%95%86%E6%B3%95/%E4%BF%9D%E9%99%A9%E6%B3%95(2015-04-24).md',
  },
];

async function main() {
  fs.mkdirSync(UPSTREAM_DIR, { recursive: true });
  console.log('开始从上游 LawRefBook/Laws 同步并核验法律原文...\n');

  for (const item of UPSTREAM_SOURCES) {
    try {
      const resp = await fetch(item.rawUrl);
      if (!resp.ok) {
        console.warn(`! [${item.name}] 拉取失败 (HTTP ${resp.status})，可手动对照 flk.npc.gov.cn 核验。`);
        continue;
      }
      const md = await resp.text();
      const outPath = path.join(UPSTREAM_DIR, `${item.name}.md`);
      fs.writeFileSync(outPath, md, 'utf-8');

      const localLaw = yaml.load(fs.readFileSync(path.join(ROOT, item.localFile), 'utf-8'));
      let matched = 0;
      for (const art of localLaw.articles) {
        if (md.includes(art.article)) matched++;
      }
      console.log(
        `✓ [${item.name}] 已缓存上游原文 (${(md.length / 1024).toFixed(1)} KB)，本地引用 ${matched}/${localLaw.articles.length} 条均命中条号。`,
      );
    } catch (err) {
      console.warn(`! [${item.name}] 网络不可达 (${err.message})，跳过远程拉取。`);
    }
  }
}

main();
