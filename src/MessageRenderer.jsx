import React from 'react';
import { Bubble, Typing, TypingBubble } from '@chatui/core';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';

// 可选：把类名做成可配置
const MARKDOWN_CLASS = 'markdown-body';

// 简单的 Markdown 特征判断
function isMarkdown(text) {
  if (typeof text !== 'string') return false;
  const mdPatterns = [
    /^#{1,6}\s+/m,                 // # 标题
    /\*\*[^*]+\*\*/m,              // **加粗**
    /\*[^*]+\*/m,                  // *斜体*
    /`{1,3}[^`]+`{1,3}/m,          // `code` 或 ```code```
    /\[[^\]]+\]\([^)]+\)/m,        // [text](url)
    /^\s*[-*+]\s+/m,               // - 列表
    /^\s*\d+\.\s+/m,               // 1. 列表
    /^>\s+/m,                      // > 引用
    /!\[[^\]]*\]\([^)]+\)/m,       // 图片
    /\|.*\|/m,                     // 表格
  ];
  return mdPatterns.some((re) => re.test(text));
}

/**
 * 渲染消息内容
 * @param {object} msg - ChatUI 的消息对象
 * @param {object} [opts] - 可选项
 * @param {string} [opts.markdownClassName='markdown-body'] - markdown 容器类名
 */
export default function renderMessageContent(msg, opts = {}) {
  const { type, content, position } = msg;
  const markdownClassName = opts.markdownClassName || MARKDOWN_CLASS;

  switch (type) {
    case 'text': {
      // 右侧（用户）不走 Markdown，直接普通气泡
      if (position === 'right') {
        return <Bubble content={content.text} />;
      }
      // 左侧（助手）如果是 markdown，用 ReactMarkdown 渲染
      if (isMarkdown(content.text)) {
        return (
          <Bubble>
            <div className={markdownClassName}>
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw, rehypeSanitize]}
              >
                {content.text}
              </ReactMarkdown>
            </div>
          </Bubble>
        );
      }
      // 否则用“打字气泡”做渐显
      return (
        <TypingBubble
          content={content.text}
          isRichText
          options={{ step: [1, 6], interval: 80 }}
        />
      );
    }

    case 'typing':
      return (
        <div className="Message-content">
          <Typing text="Thinking" />
        </div>
      );

    case 'audio':
      // content: { src, caption? }
      return (
        <Bubble>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: 4,
              width: '100%',
            }}
          >
            <audio
              src={content.src}
              controls
              preload="none"
              // autoPlay={position !== 'right'}
              style={{
                display: 'block',
                width: '100%',
                minWidth: 240, // ✅ 设置最小宽度，可根据UI调整
              }}
            />

            {content.caption && (
              <CollapsibleCaption text={content.caption} maxLines={1} />
            )}
          </div>
        </Bubble>


      );

    default:
      return null;
  }
}






import { useEffect, useLayoutEffect, useRef, useState } from 'react';

function CollapsibleCaption({ text, maxLines = 1 }) {
  const [expanded, setExpanded] = useState(false);
  const [overflowing, setOverflowing] = useState(false);
  const contentRef = useRef(null);

  // 检测是否溢出（决定要不要显示“展开”按钮）
  useLayoutEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    // 先强制成未折叠再测量
    el.style.display = '-webkit-box';
    el.style.webkitLineClamp = String(maxLines);
    el.style.webkitBoxOrient = 'vertical';
    el.style.overflow = 'hidden';

    // 放到下一帧测量，避免布局抖动
    const id = requestAnimationFrame(() => {
      const needCollapse = el.scrollHeight > el.clientHeight + 1; // +1 防抖
      setOverflowing(needCollapse);
    });
    return () => cancelAnimationFrame(id);
  }, [text, maxLines]);

  useEffect(() => {
    // 当展开/收起切换时，去掉或应用行数限制
    const el = contentRef.current;
    if (!el) return;
    if (expanded) {
      el.style.display = 'block';
      el.style.webkitLineClamp = 'unset';
      el.style.overflow = 'visible';
    } else {
      el.style.display = '-webkit-box';
      el.style.webkitLineClamp = String(maxLines);
      el.style.webkitBoxOrient = 'vertical';
      el.style.overflow = 'hidden';
    }
  }, [expanded, maxLines]);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
      <span
        ref={contentRef}
        style={{
          fontSize: 12,
          opacity: 0.7,
          lineHeight: 1.4,
          // 下面两行用于在容器里正确裁切
          display: '-webkit-box',
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          WebkitLineClamp: maxLines,
          // 给太长文本一个淡出视觉（未展开时）
          position: 'relative',
          maxWidth: 360, // 你可以改为百分比或去掉
        }}
      >
        {text}
        {!expanded && overflowing && (
          <span
            aria-hidden
            style={{
              position: 'absolute',
              right: 0,
              bottom: 0,
              width: 60,
              height: '100%',
              background:
                'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,1) 70%)',
            }}
          />
        )}
      </span>

      {overflowing && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          style={{
            fontSize: 12,
            border: 'none',
            background: 'none',
            color: '#2563eb',
            cursor: 'pointer',
            padding: 0,
            whiteSpace: 'nowrap',
          }}
          aria-expanded={expanded}
        >
          {expanded ? 'hide' : 'show'}
        </button>
      )}
    </div>
  );
}

