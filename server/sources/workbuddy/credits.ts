// WorkBuddy 账户积分：通过本机已登录桌面端的 WBIPC 通道只读查询
// /billing/meter/get-user-resource-summary 的 TotalCredits（积分余量），并从本机
// workbuddy.db 的 session_usage.credit_json 汇总 30天/7天/当天积分消耗，写入用量卡片。
// 不读取、不存储凭据，也不发起外网请求；失败时静默保留上一次数字。
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import type { AccountsService } from '../../accounts/service';
import { errMsg, log } from '../../log';
import { readCreditsSpent } from './credits-spent';

const execFileAsync = promisify(execFile);
const HERE = dirname(fileURLToPath(import.meta.url));
const FALLBACK = join(process.cwd(), 'server/sources/workbuddy/credits_probe.py');
const PROBE = [
  join(HERE, 'credits_probe.py'),
  join(HERE, 'sources/workbuddy/credits_probe.py'),
  FALLBACK,
].find(existsSync) ?? FALLBACK;
const POLL_MS = 5 * 60_000;

export class WorkBuddyCredits {
  private timer?: ReturnType<typeof setInterval>;

  constructor(private readonly accounts: AccountsService, private readonly accountId = '.workbuddy') {}

  start(): void {
    void this.refresh();
    this.timer = setInterval(() => void this.refresh(), POLL_MS);
    this.timer.unref?.();
  }

  stop(): void {
    clearInterval(this.timer);
  }

  private async refresh(): Promise<void> {
    // 本地积分消耗与 WBIPC 探针独立：即使 WorkBuddy 桌面端未打开，也能更新消耗统计。
    const spent = await readCreditsSpent();
    let remaining: number | undefined;
    try {
      const { stdout } = await execFileAsync('python3', [PROBE], { timeout: 12_000 });
      const data = JSON.parse(stdout.trim()) as { ok?: boolean; remaining?: unknown };
      if (data.ok === true && typeof data.remaining === 'number' && Number.isFinite(data.remaining)) {
        remaining = data.remaining;
        log.clearOnce('workbuddy-credits');
      }
    } catch (err) {
      // WorkBuddy 未打开或 IPC 暂不可用时静默跳过，不刷屏。
      log.warnOnce('workbuddy-credits', `WorkBuddy 积分余量暂不可用（${errMsg(err)}）。`);
    }
    if (remaining === undefined && !spent) return;
    const prev = this.accounts.usageView(this.accountId).usage;
    const now = Date.now();
    const credits = remaining !== undefined ? { remaining } : prev?.credits;
    const creditsSpent = spent ?? prev?.creditsSpent;
    if (!credits && !creditsSpent) return;
    this.accounts.setUsage(this.accountId, {
      source: 'workbuddy',
      ...(credits ? { credits } : {}),
      ...(creditsSpent ? { creditsSpent } : {}),
      tokens: prev?.tokens,
      fetchedAt: now,
      refreshedAt: Math.max(prev?.refreshedAt ?? 0, now),
    });
  }
}
