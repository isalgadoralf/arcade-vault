export const AV_USER_KEY = "av_user";
export const AV_USER_SYNC_EVENT = "av_user-sync";

export function subscribeAvUser(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(AV_USER_SYNC_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(AV_USER_SYNC_EVENT, callback);
  };
}

export function getAvUserSnapshot(): string | null {
  try {
    return localStorage.getItem(AV_USER_KEY);
  } catch {
    return null;
  }
}
