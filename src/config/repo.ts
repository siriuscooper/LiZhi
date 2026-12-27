export const REPO_URL = 'https://github.com/siriuscooper/LiZhi';
export const LICENSE_URL = `${REPO_URL}/blob/main/LICENSE`;
export const ISSUES_URL = `${REPO_URL}/issues`;

/**
 * 生成预填标题的 GitHub Issue 纠错直达链接，方便社区反馈法条修订或地域口径差异
 */
export function buildCorrectionIssueUrl(contextTitle?: string): string {
  const params = new URLSearchParams({
    template: 'law-correction.md',
    title: contextTitle ? `[法条/口径纠错] ${contextTitle}` : '[法条/口径纠错] ',
  });
  return `${REPO_URL}/issues/new?${params.toString()}`;
}
