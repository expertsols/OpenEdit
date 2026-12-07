import { Node, mergeAttributes } from '@tiptap/core';
import {
  isSafeEmbedSrc,
  parseEmbedUrl,
  type EmbedProvider,
  type ParsedEmbed,
} from './providers';

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    embed: {
      setEmbed: (attrs: { src: string; provider?: EmbedProvider; title?: string }) => ReturnType;
    };
  }
}

function youtubeThumb(id: string): string {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

function youtubeIdFromEmbed(embedUrl: string): string | null {
  const match = embedUrl.match(/\/embed\/([\w-]{6,32})/);
  return match?.[1] ?? null;
}

function buildEmbedDom(parsed: ParsedEmbed): HTMLElement {
  const dom = document.createElement('div');
  dom.className = `oe-embed oe-embed--${parsed.provider}`;
  dom.dataset.oeEmbed = parsed.provider;
  dom.dataset.src = parsed.src;
  dom.dataset.provider = parsed.provider;
  dom.dataset.title = parsed.title;
  dom.contentEditable = 'false';
  dom.draggable = true;

  if (parsed.embedUrl) {
    const frame = document.createElement('div');
    frame.className = 'oe-embed__frame';

    const id = youtubeIdFromEmbed(parsed.embedUrl);
    if (parsed.provider === 'youtube' && id) {
      // Poster first — avoids a giant black empty iframe while/if the player is blocked.
      const poster = document.createElement('button');
      poster.type = 'button';
      poster.className = 'oe-embed__poster';
      poster.setAttribute('aria-label', `Play ${parsed.title}`);
      poster.innerHTML = `
        <img class="oe-embed__thumb" src="${youtubeThumb(id)}" alt="" loading="lazy" />
        <span class="oe-embed__play" aria-hidden="true"></span>
      `;
      poster.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        const iframe = document.createElement('iframe');
        iframe.className = 'oe-embed__iframe';
        iframe.src = `${parsed.embedUrl}?autoplay=1`;
        iframe.title = parsed.title;
        iframe.loading = 'lazy';
        iframe.allow =
          'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        iframe.allowFullscreen = true;
        iframe.referrerPolicy = 'strict-origin-when-cross-origin';
        iframe.setAttribute(
          'sandbox',
          'allow-scripts allow-same-origin allow-presentation allow-popups',
        );
        frame.replaceChildren(iframe);
      });
      frame.appendChild(poster);
    } else {
      const iframe = document.createElement('iframe');
      iframe.className = 'oe-embed__iframe';
      iframe.src = parsed.embedUrl;
      iframe.title = parsed.title;
      iframe.loading = 'lazy';
      iframe.allow =
        'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.setAttribute(
        'sandbox',
        'allow-scripts allow-same-origin allow-presentation allow-popups',
      );
      frame.appendChild(iframe);
    }

    dom.appendChild(frame);
  }

  const caption = document.createElement('a');
  caption.className = 'oe-embed__link';
  caption.href = parsed.src;
  caption.target = '_blank';
  caption.rel = 'noopener noreferrer nofollow';
  caption.textContent = parsed.title || parsed.src;
  dom.appendChild(caption);

  return dom;
}

export const Embed = Node.create({
  name: 'embed',
  group: 'block',
  atom: true,
  draggable: true,
  selectable: true,

  addOptions() {
    return {
      HTMLAttributes: {},
    };
  },

  addAttributes() {
    return {
      src: {
        default: null,
        parseHTML: (element) => {
          const src = element.getAttribute('data-src') ?? element.getAttribute('href');
          return src && isSafeEmbedSrc(src) ? src : null;
        },
        // Prevent TipTap from dumping raw `src` onto the wrapper div.
        renderHTML: () => ({}),
      },
      provider: {
        default: 'url',
        parseHTML: (element) => element.getAttribute('data-provider') ?? 'url',
        renderHTML: () => ({}),
      },
      title: {
        default: null,
        parseHTML: (element) => element.getAttribute('data-title') ?? element.getAttribute('title'),
        renderHTML: () => ({}),
      },
    };
  },

  parseHTML() {
    return [
      { tag: 'div[data-oe-embed]' },
      { tag: 'figure[data-oe-embed]' },
    ];
  },

  renderHTML({ node, HTMLAttributes }) {
    const parsed = typeof node.attrs.src === 'string' ? parseEmbedUrl(node.attrs.src) : null;
    if (!parsed) {
      return [
        'div',
        { class: 'oe-embed oe-embed--invalid', 'data-oe-embed': 'invalid' },
        'Invalid embed',
      ];
    }

    const attrs = mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
      class: `oe-embed oe-embed--${parsed.provider}`,
      'data-oe-embed': parsed.provider,
      'data-src': parsed.src,
      'data-provider': parsed.provider,
      'data-title': parsed.title,
    });

    if (parsed.embedUrl) {
      return [
        'div',
        attrs,
        [
          'div',
          { class: 'oe-embed__frame' },
          [
            'iframe',
            {
              class: 'oe-embed__iframe',
              src: parsed.embedUrl,
              title: parsed.title,
              loading: 'lazy',
              allow:
                'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share',
              allowfullscreen: 'true',
              referrerpolicy: 'strict-origin-when-cross-origin',
              sandbox: 'allow-scripts allow-same-origin allow-presentation allow-popups',
            },
          ],
        ],
        [
          'a',
          {
            class: 'oe-embed__link',
            href: parsed.src,
            target: '_blank',
            rel: 'noopener noreferrer nofollow',
          },
          parsed.title || parsed.src,
        ],
      ];
    }

    return [
      'div',
      attrs,
      [
        'a',
        {
          class: 'oe-embed__link',
          href: parsed.src,
          target: '_blank',
          rel: 'noopener noreferrer nofollow',
        },
        parsed.title || parsed.src,
      ],
    ];
  },

  addNodeView() {
    return ({ node }) => {
      const parsed =
        typeof node.attrs.src === 'string' ? parseEmbedUrl(node.attrs.src) : null;
      if (!parsed) {
        const dom = document.createElement('div');
        dom.className = 'oe-embed oe-embed--invalid';
        dom.textContent = 'Invalid embed';
        return { dom };
      }
      const dom = buildEmbedDom(parsed);
      return {
        dom,
        ignoreMutation: () => true,
        selectNode: () => {
          dom.classList.add('is-selected');
        },
        deselectNode: () => {
          dom.classList.remove('is-selected');
        },
      };
    };
  },

  addCommands() {
    return {
      setEmbed:
        (attrs) =>
        ({ commands }) => {
          const parsed = parseEmbedUrl(attrs.src);
          if (!parsed) return false;
          return commands.insertContent({
            type: this.name,
            attrs: {
              src: parsed.src,
              provider: parsed.provider,
              title: attrs.title ?? parsed.title,
            },
          });
        },
    };
  },
});
