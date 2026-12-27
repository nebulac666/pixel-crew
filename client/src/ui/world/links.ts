// 指向 Pixel Crew World 的外部链接（条款与隐私），供「设置」区块、「你的大楼」卡片、
// 「查看已发送内容」窗口以及邀请卡片使用。
import { h } from '../dom';

export const PIXEL_CREW_REPO_URL = 'https://github.com/nebulac666/pixel-crew';
export const WORLD_TERMS_URL = `${PIXEL_CREW_REPO_URL}/blob/main/docs/world/termos.md`;
export const WORLD_PRIVACY_URL = `${PIXEL_CREW_REPO_URL}/blob/main/docs/world/privacidade.md`;

/** 外部链接（条款、隐私），始终在新标签页打开。 */
export function extLink(text: string, href: string): HTMLAnchorElement {
  return h('a', { class: 'ui-link-btn', text, attrs: { href, target: '_blank', rel: 'noopener noreferrer' } });
}
