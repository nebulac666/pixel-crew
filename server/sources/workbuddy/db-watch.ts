// WorkBuddy 新增/删除会话时都会写入 workbuddy.db（deleted_at = 时间戳）。
// 监听该文件（含 WAL/SHM）的变化，立即触发办公室同步，避免固定 5 秒轮询带来的延迟。
// 只监听本机数据库文件，不写入、不改动 WorkBuddy 数据。
import { watch, type FSWatcher } from 'node:fs';
import { dirname, basename } from 'node:path';

/** 判断文件事件是否属于 WorkBuddy 会话数据库（workbuddy.db、workbuddy.db-wal 等）。 */
export function isWorkBuddyDbFile(dbPath: string, filename: string): boolean {
  const base = basename(dbPath);
  return filename === base || filename.startsWith(`${base}-`);
}

/**
 * 监听 WorkBuddy 数据库文件所在目录；变化后防抖触发 onChange。
 * 返回停止监听的函数；不支持监听时返回空函数（退回 5 秒轮询）。
 */
export function watchWorkBuddyDb(dbPath: string, onChange: () => void, debounceMs = 200): () => void {
  let watcher: FSWatcher | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const trigger = () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = undefined;
      onChange();
    }, debounceMs);
  };
  try {
    watcher = watch(dirname(dbPath), (_event, filename) => {
      if (!filename || isWorkBuddyDbFile(dbPath, String(filename))) trigger();
    });
  } catch {
    return () => {};
  }
  return () => {
    if (timer) clearTimeout(timer);
    try {
      watcher?.close();
    } catch {
      // 忽略关闭失败
    }
  };
}
