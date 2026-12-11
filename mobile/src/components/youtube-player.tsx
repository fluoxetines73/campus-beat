// YouTube IFrame Player API trong Android WebView.
//
// Trang HTML được nạp với baseUrl HTTPS đại diện cho Android application ID. Referer và
// origin vì vậy nhất quán với trang nhúng, theo yêu cầu nhận diện ứng dụng của YouTube.
// Thiếu Referer hợp lệ khiến player báo lỗi 153.

import { forwardRef, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import WebViewBase, { type WebViewMessageEvent, type WebViewProps } from 'react-native-webview';

// Kiểu class của WebView chưa khớp với kiểu JSX của React 19.
type WebViewHandle = { injectJavaScript: (script: string) => void };
const WebView = WebViewBase as unknown as React.ComponentType<WebViewProps & { ref?: React.Ref<WebViewHandle> }>;

export const EMBED_ORIGIN = 'https://dev.campusbeat.mobile';

export type YouTubeState = 'unstarted' | 'ended' | 'playing' | 'paused' | 'buffering' | 'cued';

/** Phân loại lỗi IFrame theo đặc tả. */
export type YouTubeErrorKind = 'not_embeddable' | 'not_found' | 'identity' | 'playback' | 'network';

export function classifyYouTubeError(code: number): YouTubeErrorKind {
  if (code === 101 || code === 150) return 'not_embeddable';
  if (code === 100) return 'not_found';
  if (code === 153 || code === 152) return 'identity';
  return 'playback';
}

export type YouTubePlayerHandle = { play: () => void; pause: () => void; stop: () => void };

type Props = {
  videoId: string;
  /** Tên video để TalkBack đọc khi chạm vào khung phát. */
  title: string;
  onReady?: () => void;
  onStateChange?: (state: YouTubeState) => void;
  onError?: (kind: YouTubeErrorKind, code: number | null) => void;
};

const stateNames: Record<number, YouTubeState> = {
  [-1]: 'unstarted',
  0: 'ended',
  1: 'playing',
  2: 'paused',
  3: 'buffering',
  5: 'cued',
};

function playerHtml(videoId: string): string {
  const id = JSON.stringify(videoId);
  const origin = JSON.stringify(EMBED_ORIGIN);
  return `<!DOCTYPE html>
<html><head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<meta name="referrer" content="strict-origin-when-cross-origin">
<style>html,body{margin:0;padding:0;height:100%;background:#000;overflow:hidden}#player{position:absolute;inset:0;width:100%;height:100%}</style>
</head><body>
<div id="player"></div>
<script>
  function send(message) { window.ReactNativeWebView.postMessage(JSON.stringify(message)); }
  var tag = document.createElement('script');
  tag.src = 'https://www.youtube.com/iframe_api';
  tag.onerror = function () { send({ type: 'network' }); };
  document.head.appendChild(tag);
  var player;
  function onYouTubeIframeAPIReady() {
    player = new YT.Player('player', {
      width: '100%', height: '100%', videoId: ${id},
      playerVars: { playsinline: 1, rel: 0, origin: ${origin}, widget_referrer: ${origin}, cc_load_policy: 0, hl: 'vi' },
      events: {
        onReady: function () { send({ type: 'ready' }); },
        onStateChange: function (event) { send({ type: 'state', data: event.data }); },
        onError: function (event) { send({ type: 'error', data: event.data }); }
      }
    });
  }
  window.campusbeat = {
    play: function () { player && player.playVideo && player.playVideo(); },
    pause: function () { player && player.pauseVideo && player.pauseVideo(); },
    stop: function () { player && player.stopVideo && player.stopVideo(); }
  };
</script>
</body></html>`;
}

export const YouTubePlayer = forwardRef<YouTubePlayerHandle, Props>(function YouTubePlayer(
  { videoId, title, onReady, onStateChange, onError },
  ref,
) {
  const webView = useRef<WebViewHandle>(null);
  const source = useMemo(() => ({ html: playerHtml(videoId), baseUrl: EMBED_ORIGIN }), [videoId]);
  const [playing, setPlaying] = useState(false);

  const run = (command: 'play' | 'pause' | 'stop') =>
    webView.current?.injectJavaScript(`window.campusbeat && window.campusbeat.${command}(); true;`);

  useImperativeHandle(ref, () => ({ play: () => run('play'), pause: () => run('pause'), stop: () => run('stop') }), []);

  const handleMessage = (event: WebViewMessageEvent) => {
    let message: { type?: string; data?: number };
    try {
      message = JSON.parse(event.nativeEvent.data);
    } catch {
      return;
    }
    if (message.type === 'ready') onReady?.();
    else if (message.type === 'state' && typeof message.data === 'number') {
      const state = stateNames[message.data] ?? 'unstarted';
      setPlaying(state === 'playing' || state === 'buffering');
      onStateChange?.(state);
    }
    else if (message.type === 'error') {
      const code = typeof message.data === 'number' ? message.data : null;
      onError?.(code === null ? 'playback' : classifyYouTubeError(code), code);
    } else if (message.type === 'network') onError?.('network', null);
  };

  return (
    // Nội dung IFrame không lộ cho TalkBack, nên khung phát là một nút: chạm hai lần để phát/tạm dừng.
    <View
      style={styles.frame}
      accessible
      accessibilityRole="button"
      accessibilityLabel={`Trình phát YouTube: ${title}`}
      accessibilityHint={playing ? 'Chạm hai lần để tạm dừng' : 'Chạm hai lần để phát'}
      accessibilityActions={[{ name: 'activate' }]}
      onAccessibilityAction={() => run(playing ? 'pause' : 'play')}
    >
      <WebView
        ref={webView}
        source={source}
        originWhitelist={['https://*']}
        javaScriptEnabled
        domStorageEnabled
        allowsInlineMediaPlayback
        allowsFullscreenVideo
        mediaPlaybackRequiresUserAction={false}
        setSupportMultipleWindows={false}
        onMessage={handleMessage}
        onError={() => onError?.('network', null)}
        onHttpError={(event) => {
          if (event.nativeEvent.url.includes('youtube.com')) onError?.('network', event.nativeEvent.statusCode);
        }}
        style={styles.webView}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  frame: { width: '100%', aspectRatio: 16 / 9, backgroundColor: '#000' },
  webView: { flex: 1, backgroundColor: '#000' },
});
