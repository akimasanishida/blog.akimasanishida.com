// User-Agent 文字列を「ブラウザ / OS」の短い表示に要約する。ログイン履歴の表示用。
// 網羅的な UA 解析は狙わず、主要環境を人に読める形にする程度のヒューリスティック。
// 判定できない部分・UA 欠落時は「不明」を返す。

function detectOS(ua: string): string | null {
  // iOS は iPhone/iPad、Android より先に判定する（順序依存）。
  if (/iPhone|iPad|iPod/.test(ua)) return "iOS";
  if (/Android/.test(ua)) return "Android";
  if (/Windows/.test(ua)) return "Windows";
  // Mac 判定は iOS を除外した後に行う（iPhone の UA に "like Mac OS X" が含まれるため）。
  // デスクトップ表示の iPad は Mac と同じ UA を出すため区別できず、macOS になる。
  if (/Macintosh|Mac OS X/.test(ua)) return "macOS";
  if (/Linux/.test(ua)) return "Linux";
  return null;
}

function detectBrowser(ua: string): string | null {
  // Edge/Chrome は他の派生を含むため、限定的なものから順に判定する。
  if (/Edg(A|iOS)?\//.test(ua)) return "Edge";
  if (/OPR\/|Opera/.test(ua)) return "Opera";
  if (/(Firefox|FxiOS)\//.test(ua)) return "Firefox";
  if (/(Chrome|CriOS)\//.test(ua) && !/Chromium/.test(ua)) return "Chrome";
  if (/Chromium/.test(ua)) return "Chromium";
  // Safari は Chrome/Chromium を除外した後（Chrome の UA にも Safari が含まれるため）。
  if (/Safari\//.test(ua)) return "Safari";
  return null;
}

export function summarizeUserAgent(ua?: string | null): string {
  if (!ua || ua.trim() === "") return "不明";
  const browser = detectBrowser(ua);
  const os = detectOS(ua);
  if (browser && os) return `${browser} / ${os}`;
  if (browser) return browser;
  if (os) return os;
  return "不明";
}
